import { useState } from 'react';
import { showToast } from '../../components/UI';

export default function FacultyMaterials() {
  const [materials, setMaterials] = useState([
    { id:1, title:'Data Structures - Week 4 Notes', subject:'CS301', type:'PDF', size:'2.4 MB', uploaded:'2 days ago', downloads:34 },
    { id:2, title:'Algorithm Design Slides Ch.3', subject:'CS302', type:'PPT', size:'4.1 MB', uploaded:'1 week ago', downloads:52 },
    { id:3, title:'DBMS Lab Manual 2024', subject:'CS303', type:'PDF', size:'1.8 MB', uploaded:'3 days ago', downloads:21 },
  ]);
  const [dragging, setDragging] = useState(false);
  const [form, setForm] = useState({ title:'', subject:'', description:'' });
  const [showForm, setShowForm] = useState(false);

  const handleUpload = (e) => {
    e.preventDefault();
    showToast('✅ Material uploaded successfully!');
    setMaterials(prev => [{
      id: prev.length + 1,
      title: form.title || 'New Material',
      subject: form.subject || 'General',
      type: 'PDF',
      size: '1.0 MB',
      uploaded: 'Just now',
      downloads: 0,
    }, ...prev]);
    setForm({ title:'', subject:'', description:'' });
    setShowForm(false);
  };

  const typeColors = { PDF:'#FEE2E2', PPT:'#FEF3C7', DOC:'#EEF2FF', VIDEO:'#EDE9FE' };
  const typeTextColors = { PDF:'#DC2626', PPT:'#D97706', DOC:'#1D4ED8', VIDEO:'#6D28D9' };

  return (
    <div className="screen">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div style={{ fontSize:13, color:'var(--text-muted)' }}>{materials.length} resources uploaded</div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Upload Material'}
        </button>
      </div>

      <div className="two-col-grid" style={{ alignItems:'start' }}>
        {/* Upload zone */}
        {showForm && (
          <div className="card">
            <div className="card-title">Upload New Resource</div>
            <form onSubmit={handleUpload}>
              {/* Drop zone */}
              <div
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => { e.preventDefault(); setDragging(false); showToast('File added'); }}
                style={{
                  border:`2px dashed ${dragging ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius:14, padding:'40px 20px',
                  textAlign:'center', background: dragging ? 'var(--primary-light)' : 'var(--bg)',
                  transition:'all 0.2s', marginBottom:20, cursor:'pointer',
                }}
              >
                <div style={{ fontSize:40, marginBottom:12 }}>☁️</div>
                <div style={{ fontWeight:700, color:'var(--text-primary)', marginBottom:6 }}>
                  Drag & drop your files here
                </div>
                <div style={{ fontSize:13, color:'var(--text-muted)', marginBottom:16 }}>
                  Support for PDF, PPT, DOC, and video files
                </div>
                <label className="btn btn-secondary" style={{ cursor:'pointer' }}>
                  📁 Select File
                  <input type="file" style={{ display:'none' }} />
                </label>
              </div>

              <div className="form-group">
                <label className="form-label">Resource Title *</label>
                <input className="form-input" placeholder="e.g. Week 5 Lecture Notes"
                  value={form.title} onChange={e => setForm({...form, title:e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input className="form-input" placeholder="e.g. Data Structures"
                  value={form.subject} onChange={e => setForm({...form, subject:e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input" rows="2" value={form.description}
                  onChange={e => setForm({...form, description:e.target.value})} style={{ resize:'vertical' }} />
              </div>
              <button type="submit" className="btn btn-primary btn-full">📤 Upload Material</button>
            </form>
          </div>
        )}

        {/* Materials list */}
        <div className="card" style={{ gridColumn: showForm ? undefined : '1 / -1' }}>
          <div className="card-title">Uploaded Resources</div>
          {materials.map(m => (
            <div key={m.id} className="list-item">
              <div style={{
                width:44, height:44, borderRadius:10,
                background: typeColors[m.type] || '#F3F4F6',
                display:'flex', alignItems:'center', justifyContent:'center',
                font:`700 11px Inter,sans-serif`, color: typeTextColors[m.type] || '#374151',
                flexShrink:0,
              }}>
                {m.type}
              </div>
              <div className="list-item-content">
                <div className="list-item-title">{m.title}</div>
                <div className="list-item-sub">{m.subject} · {m.size} · {m.uploaded}</div>
              </div>
              <div className="list-item-right">
                <div style={{ fontSize:12, color:'var(--text-muted)', marginBottom:6 }}>
                  📥 {m.downloads} downloads
                </div>
                <div style={{ display:'flex', gap:6 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => showToast('Sharing link copied!')}>Share</button>
                  <button className="btn btn-sm" style={{ background:'var(--warning-light)', color:'var(--warning)' }}
                    onClick={() => setMaterials(prev => prev.filter(x => x.id !== m.id))}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
