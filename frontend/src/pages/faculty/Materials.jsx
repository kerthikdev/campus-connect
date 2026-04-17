import { useState, useEffect } from 'react';
import { showToast } from '../../components/UI';
import api from '../../api/axios';

export default function FacultyMaterials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [form, setForm] = useState({ title: '', subject: '', description: '', type: 'PDF' });
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = () => {
    api.get('/faculty/materials')
      .then(r => setMaterials(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.title) { showToast('❌ Title is required'); return; }
    setSaving(true);
    try {
      await api.post('/faculty/materials', form);
      showToast('✅ Material uploaded successfully!');
      setForm({ title: '', subject: '', description: '', type: 'PDF' });
      setShowForm(false);
      load();
    } catch {
      showToast('❌ Failed to upload material');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    setDeleting(id);
    try {
      await api.delete(`/faculty/materials/${id}`);
      showToast(`🗑️ "${title}" deleted`);
      setMaterials(prev => prev.filter(m => m._id !== id));
    } catch {
      showToast('❌ Failed to delete material');
    } finally {
      setDeleting(null);
    }
  };

  const handleShare = (m) => {
    const shareUrl = `${window.location.origin}/materials/${m._id}`;
    navigator.clipboard?.writeText(shareUrl)
      .then(() => showToast('🔗 Link copied to clipboard!'))
      .catch(() => showToast('🔗 ' + shareUrl));
  };

  const typeColors = { PDF: '#FEE2E2', PPT: '#FEF3C7', DOC: '#EEF2FF', VIDEO: '#EDE9FE', OTHER: '#F3F4F6' };
  const typeTextColors = { PDF: '#DC2626', PPT: '#D97706', DOC: '#1D4ED8', VIDEO: '#6D28D9', OTHER: '#374151' };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400, color: 'var(--text-muted)' }}>
      Loading materials...
    </div>
  );

  return (
    <div className="screen">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          {materials.length} resource{materials.length !== 1 ? 's' : ''} uploaded
        </div>
        <button
          className="btn btn-primary"
          style={{ width: 'auto', padding: '10px 20px' }}
          onClick={() => setShowForm(v => !v)}
        >
          {showForm ? '✕ Cancel' : '+ Upload Material'}
        </button>
      </div>

      {/* Upload form — full width */}
      {showForm && (
        <div className="card" style={{ marginBottom: 20, border: '2px solid var(--primary)' }}>
          <div className="card-title">Upload New Resource</div>
          <form onSubmit={handleUpload}>
            {/* Drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => { e.preventDefault(); setDragging(false); showToast('📎 File selected'); }}
              style={{
                border: `2px dashed ${dragging ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: 14, padding: '28px 20px',
                textAlign: 'center', background: dragging ? 'var(--primary-light)' : 'var(--bg)',
                transition: 'all 0.2s', marginBottom: 20, cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: 36, marginBottom: 8 }}>☁️</div>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>Drag & drop files here</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>PDF, PPT, DOC, videos</div>
              <label className="btn btn-secondary" style={{ width: 'auto', padding: '8px 16px', cursor: 'pointer', display: 'inline-flex' }}>
                📁 Select File
                <input type="file" style={{ display: 'none' }} onChange={() => showToast('📎 File selected')} />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Resource Title *</label>
                <input className="form-input" placeholder="e.g. Week 5 Lecture Notes"
                  value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Subject</label>
                <input className="form-input" placeholder="e.g. Data Structures"
                  value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Type</label>
                <select className="form-input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  {['PDF', 'PPT', 'DOC', 'VIDEO', 'OTHER'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description (optional)</label>
              <textarea className="form-input" rows="2" value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                style={{ resize: 'vertical' }} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '10px 24px' }} disabled={saving}>
                {saving ? '⏳ Uploading...' : '📤 Upload Material'}
              </button>
              <button type="button" className="btn btn-secondary" style={{ width: 'auto', padding: '10px 20px' }} onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Materials list */}
      <div className="card">
        <div className="card-title">
          Uploaded Resources
          <span className="badge badge-primary">{materials.length}</span>
        </div>
        {materials.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📁</div>
            <div className="empty-state-text">No materials yet</div>
            <div className="empty-state-sub">Click "+ Upload Material" to add your first resource</div>
          </div>
        ) : materials.map(m => (
          <div key={m._id} className="list-item">
            <div style={{
              width: 48, height: 48, borderRadius: 10,
              background: typeColors[m.type] || '#F3F4F6',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 11, color: typeTextColors[m.type] || '#374151',
              flexShrink: 0, fontFamily: 'Inter, sans-serif',
            }}>
              {m.type}
            </div>
            <div className="list-item-content">
              <div className="list-item-title">{m.title}</div>
              <div className="list-item-sub">
                {m.subject && `${m.subject} · `}
                {m.createdAt ? new Date(m.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Just now'}
              </div>
              {m.description && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{m.description}</div>
              )}
            </div>
            <div className="list-item-right">
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                📥 {m.downloads || 0} downloads
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ width: 'auto' }}
                  onClick={() => handleShare(m)}
                >🔗 Share</button>
                <button
                  className="btn btn-sm"
                  style={{ background: 'var(--warning-light)', color: 'var(--warning)', width: 'auto' }}
                  disabled={deleting === m._id}
                  onClick={() => handleDelete(m._id, m.title)}
                >
                  {deleting === m._id ? '...' : '🗑️ Delete'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
