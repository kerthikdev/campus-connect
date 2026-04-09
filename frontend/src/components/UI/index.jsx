import { useState, useEffect } from 'react';

// ---- Toast ----
let toastQueue = [];
let toastListeners = [];
export function showToast(message) {
  toastQueue.push(message);
  toastListeners.forEach(fn => fn(message));
}
export function useToast() {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    const fn = (m) => { setMsg(m); setTimeout(() => setMsg(null), 2500); };
    toastListeners.push(fn);
    return () => { toastListeners = toastListeners.filter(f => f !== fn); };
  }, []);
  return msg;
}
export function Toast() {
  const msg = useToast();
  if (!msg) return null;
  return (
    <div style={{
      position: 'fixed', bottom: 28, right: 28,
      background: 'rgba(26,27,46,0.92)', color: 'white', padding: '10px 20px',
      borderRadius: 24, fontSize: 13, fontWeight: 500, zIndex: 9999,
      maxWidth: 280, textAlign: 'center', backdropFilter: 'blur(10px)',
      fontFamily: 'Inter, sans-serif', boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
      whiteSpace: 'nowrap', animation: 'fadeIn 0.3s ease',
    }}>
      {msg}
    </div>
  );
}

// ---- LoadingSpinner ----
export function LoadingSpinner({ fullScreen }) {
  const style = fullScreen ? {
    position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
    justifyContent: 'center', background: 'var(--bg)', zIndex: 100,
  } : { display: 'flex', justifyContent: 'center', padding: 32 };
  return (
    <div style={style}>
      <div style={{
        width: 40, height: 40, border: '3px solid var(--border)',
        borderTopColor: 'var(--primary)', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
    </div>
  );
}

// ---- PageHeader ----
export function PageHeader({ title, subtitle, rightEl, onBack }) {
  return (
    <div className="page-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {onBack && (
          <button className="back-btn" onClick={onBack}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
        )}
        <div>
          <div className="page-title">{title}</div>
          {subtitle && <div className="page-subtitle">{subtitle}</div>}
        </div>
      </div>
      {rightEl && rightEl}
    </div>
  );
}

// ---- CircularProgress ----
export function CircularProgress({ pct, size = 130, color }) {
  const r = (size - 20) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const fill = color || (pct >= 75 ? 'var(--success)' : 'var(--warning)');
  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} stroke="var(--border)" strokeWidth="10" fill="none"/>
        <circle cx={size/2} cy={size/2} r={r} stroke={fill} strokeWidth="10" fill="none"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease' }}/>
      </svg>
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>{pct}%</div>
        <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>attended</div>
      </div>
    </div>
  );
}

// ---- ProgressBar ----
export function ProgressBar({ pct, type = 'primary' }) {
  const colors = {
    primary: 'linear-gradient(90deg, var(--primary) 0%, #4F75FF 100%)',
    success: 'linear-gradient(90deg, #16A34A 0%, var(--success) 100%)',
    warning: 'linear-gradient(90deg, #DC2626 0%, var(--warning) 100%)',
    amber: 'linear-gradient(90deg, #D97706 0%, var(--amber) 100%)',
  };
  return (
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${pct}%`, background: colors[type] || colors.primary }} />
    </div>
  );
}

// ---- Badge ----
export function Badge({ children, variant = 'primary' }) {
  return <span className={`badge badge-${variant}`}>{children}</span>;
}

// ---- Avatar ----
export function Avatar({ initials, size = 'md', style = {} }) {
  return (
    <div className={`avatar avatar-${size}`} style={style}>
      {initials || '?'}
    </div>
  );
}
