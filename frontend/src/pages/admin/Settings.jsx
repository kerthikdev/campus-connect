import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { showToast } from '../../components/UI';

function ToggleSetting({ label, description, defaultOn = true }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div style={{
      display:'flex', alignItems:'center', justifyContent:'space-between',
      padding:'16px 20px', borderBottom:'1px solid var(--border-light)',
    }}>
      <div>
        <div style={{ fontSize:14, fontWeight:600, color:'var(--text-primary)', marginBottom:2 }}>{label}</div>
        {description && <div style={{ fontSize:12, color:'var(--text-muted)' }}>{description}</div>}
      </div>
      <div
        className={`toggle-switch ${on ? 'on' : 'off'}`}
        onClick={() => { setOn(!on); showToast(`${label} ${!on ? 'enabled' : 'disabled'}`); }}
      >
        <div className="toggle-thumb" />
      </div>
    </div>
  );
}

function SelectSetting({ label, description, options, defaultVal }) {
  const [val, setVal] = useState(defaultVal || options[0]?.value);
  return (
    <div style={{
      display:'flex', alignItems:'center', justifyContent:'space-between',
      padding:'16px 20px', borderBottom:'1px solid var(--border-light)',
    }}>
      <div style={{ flex:1, marginRight:16 }}>
        <div style={{ fontSize:14, fontWeight:600, color:'var(--text-primary)', marginBottom:2 }}>{label}</div>
        {description && <div style={{ fontSize:12, color:'var(--text-muted)' }}>{description}</div>}
      </div>
      <select
        className="form-input"
        value={val}
        onChange={e => { setVal(e.target.value); showToast(`${label} updated`); }}
        style={{ width:180 }}
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export default function AdminSettings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="screen">
      <div style={{ maxWidth:900 }}>
        {/* Admin profile summary */}
        <div className="card" style={{ marginBottom:20 }}>
          <div style={{ display:'flex', gap:16, alignItems:'center' }}>
            <div style={{
              width:64, height:64, borderRadius:'50%',
              background:'linear-gradient(135deg, #6D28D9, #8B5CF6)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:24, fontWeight:800, color:'white',
            }}>
              {user?.avatar || user?.name?.[0] || 'A'}
            </div>
            <div>
              <div style={{ fontSize:18, fontWeight:800, color:'var(--text-primary)' }}>{user?.name || 'Dr. Julian Vance'}</div>
              <div style={{ fontSize:13, color:'var(--text-secondary)' }}>Dean of Academic Affairs</div>
              <span className="badge badge-purple" style={{ marginTop:8 }}>Administrator</span>
            </div>
            <div style={{ marginLeft:'auto' }}>
              <button className="btn btn-secondary" onClick={() => showToast('Profile edit opened')}>
                ✏️ Edit Profile
              </button>
            </div>
          </div>
        </div>

        {/* Notification settings */}
        <div className="settings-section">
          <div className="settings-section-label">🔔 Notification Settings</div>
          <ToggleSetting label="Email Notifications" description="Receive alerts via email" defaultOn={true} />
          <ToggleSetting label="Attendance Alerts" description="Get notified for low attendance" defaultOn={true} />
          <ToggleSetting label="Assignment Deadline Reminders" description="Faculty reminders for grading" defaultOn={false} />
          <ToggleSetting label="New Student Registration" description="Notify on new account creation" defaultOn={true} />
        </div>

        {/* Platform settings */}
        <div className="settings-section" style={{ marginTop:16 }}>
          <div className="settings-section-label">⚙️ Platform Settings</div>
          <SelectSetting
            label="Default Academic Year"
            description="Currently active academic year"
            options={[
              { value:'2024-25', label:'2024-25' },
              { value:'2023-24', label:'2023-24' },
              { value:'2025-26', label:'2025-26' },
            ]}
            defaultVal="2024-25"
          />
          <SelectSetting
            label="Minimum Attendance Threshold"
            description="Students below this % are flagged"
            options={[
              { value:'75', label:'75%' },
              { value:'80', label:'80%' },
              { value:'85', label:'85%' },
            ]}
            defaultVal="75"
          />
          <ToggleSetting label="Maintenance Mode" description="Take the platform offline for maintenance" defaultOn={false} />
          <ToggleSetting label="Allow Student Self-Registration" description="Students can create accounts themselves" defaultOn={true} />
        </div>

        {/* Security */}
        <div className="settings-section" style={{ marginTop:16 }}>
          <div className="settings-section-label">🔒 Security</div>
          <ToggleSetting label="Two-Factor Authentication" description="Require 2FA for admin logins" defaultOn={false} />
          <ToggleSetting label="Session Timeout (30 mins)" description="Auto-logout after inactivity" defaultOn={true} />
          <div style={{ padding:'16px 20px' }}>
            <button className="btn btn-outline" onClick={() => showToast('Password reset email sent')}>
              🔑 Change Password
            </button>
          </div>
        </div>

        {/* Danger zone */}
        <div className="settings-section" style={{ marginTop:16, border:'1px solid rgba(239,68,68,0.3)' }}>
          <div className="settings-section-label" style={{ color:'var(--warning)' }}>⚠️ Danger Zone</div>
          <div style={{ padding:'16px 20px', display:'flex', gap:12 }}>
            <button
              className="btn"
              style={{ background:'var(--warning-light)', color:'var(--warning)' }}
              onClick={() => { logout(); navigate('/'); }}
            >
              🚪 Logout
            </button>
            <button
              className="btn btn-outline"
              style={{ borderColor:'var(--warning)', color:'var(--warning)' }}
              onClick={() => showToast('System reset requires confirmation')}
            >
              ⚠️ Reset All Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
