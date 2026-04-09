import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { showToast } from '../../components/UI';

export default function StudentBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('all');

  useEffect(() => {
    api.get('/students/books')
      .then(r => setBooks(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const tags = ['all', ...new Set(books.map(b => b.subject || b.tag).filter(Boolean))];
  const filtered = books.filter(b => {
    const matchSearch = b.title?.toLowerCase().includes(search.toLowerCase()) || b.author?.toLowerCase().includes(search.toLowerCase());
    const matchTag = activeTag === 'all' || b.subject === activeTag || b.tag === activeTag;
    return matchSearch && matchTag;
  });

  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:400, color:'var(--text-muted)' }}>Loading library...</div>;

  return (
    <div className="screen">
      {/* Search + filters */}
      <div className="card" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
          <div className="search-bar" style={{ flex:1, minWidth:200, marginBottom:0 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search books or authors..." />
          </div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {tags.map(tag => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={`btn btn-sm ${activeTag === tag ? 'btn-primary' : 'btn-outline'}`}
              >
                {tag.charAt(0).toUpperCase() + tag.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Book grid */}
      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <div className="empty-state-text">No books found</div>
            <div className="empty-state-sub">Try adjusting your search</div>
          </div>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:16 }}>
          {filtered.map((b, i) => (
            <div key={b._id || i} className="book-card">
              {/* Cover */}
              <div style={{
                height:120, borderRadius:12,
                background:`linear-gradient(135deg, ${['#2D5BFF','#22C55E','#8B5CF6','#F59E0B','#EF4444','#06B6D4'][i%6]}, ${['#4F75FF','#16A34A','#6D28D9','#D97706','#DC2626','#0891B2'][i%6]})`,
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:40,
              }}>
                📖
              </div>
              <div>
                <div style={{ fontWeight:700, fontSize:15, color:'var(--text-primary)', marginBottom:4 }}>{b.title}</div>
                <div style={{ fontSize:13, color:'var(--text-secondary)', marginBottom:8 }}>by {b.author || 'Unknown'}</div>
                <div style={{ display:'flex', gap:6, alignItems:'center', marginBottom:12 }}>
                  <span className="badge badge-primary">{b.subject || b.tag || 'General'}</span>
                  {b.pages && <span style={{ fontSize:11, color:'var(--text-muted)' }}>{b.pages} pages</span>}
                </div>
                <button
                  className="btn btn-primary btn-sm btn-full"
                  onClick={() => showToast(`📥 "${b.title}" download started`)}
                >
                  📥 Download PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
