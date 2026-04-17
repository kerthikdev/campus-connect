import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { showToast } from '../../components/UI';
import api from '../../api/axios';

function ToggleSetting({ label, description, defaultOn = true }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{label}</div>
        {description && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{description}</div>}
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
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
      <div style={{ flex: 1, marginRight: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{label}</div>
        {description && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{description}</div>}
      </div>
      <select className="form-input" value={val} onChange={e => { setVal(e.target.value); showToast(`${label} updated`); }} style={{ width: 180 }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export default function AdminSettings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Edit Profile state
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  // Change Password state
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/admin/profile', profileForm);
      showToast('✅ Profile updated successfully!');
      setShowEditProfile(false);
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('❌ Passwords do not match');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast('❌ Password must be at least 6 characters');
      return;
    }
    setSavingPassword(true);
    try {
      await api.put('/admin/password', passwordForm);
      showToast('✅ Password changed successfully!');
      setShowChangePassword(false);
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed to change password'));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="screen">
      <div style={{ maxWidth: 900 }}>
        {/* Admin profile summary */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'linear-gradient(135deg, #6D28D9, #8B5CF6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, fontWeight: 800, color: 'white',
            }}>
              {user?.avatar || user?.name?.[0] || 'A'}
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>{user?.name || '—'}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{user?.email || '—'}</div>
              <span className="badge badge-purple" style={{ marginTop: 8 }}>Administrator</span>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary" onClick={() => setShowEditProfile(!showEditProfile)}>
                ✏️ Edit Profile
              </button>
              <button className="btn btn-outline" onClick={() => setShowChangePassword(!showChangePassword)}>
                🔑 Change Password
              </button>
            </div>
          </div>

          {/* Inline Edit Profile Form */}
          {showEditProfile && (
            <form onSubmit={handleSaveProfile} style={{ marginTop: 20, padding: 20, background: 'var(--bg)', borderRadius: 12, border: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, marginBottom: 14, color: 'var(--text-primary)' }}>Edit Profile</div>
              <div className="two-col-grid" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-input" value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="form-input" type="email" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} required />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                  {savingProfile ? '⏳ Saving...' : '✅ Save Changes'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditProfile(false)}>Cancel</button>
              </div>
            </form>
          )}

          {/* Inline Change Password Form */}
          {showChangePassword && (
            <form onSubmit={handleChangePassword} style={{ marginTop: 20, padding: 20, background: 'var(--bg)', borderRadius: 12, border: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, marginBottom: 14, color: 'var(--text-primary)' }}>Change Password</div>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input className="form-input" type="password" value={passwordForm.oldPassword} onChange={e => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })} required />
              </div>
              <div className="two-col-grid" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input className="form-input" type="password" value={passwordForm.newPassword} onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input className="form-input" type="password" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} required />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                  {savingPassword ? '⏳ Saving...' : '🔒 Change Password'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowChangePassword(false)}>Cancel</button>
              </div>
            </form>
          )}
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
        <div className="settings-section" style={{ marginTop: 16 }}>
          <div className="settings-section-label">⚙️ Platform Settings</div>
          <SelectSetting
            label="Default Academic Year"
            description="Currently active academic year"
            options={[{ value: '2024-25', label: '2024-25' }, { value: '2023-24', label: '2023-24' }, { value: '2025-26', label: '2025-26' }]}
            defaultVal="2024-25"
          />
          <SelectSetting
            label="Minimum Attendance Threshold"
            description="Students below this % are flagged"
            options={[{ value: '75', label: '75%' }, { value: '80', label: '80%' }, { value: '85', label: '85%' }]}
            defaultVal="75"
          />
          <ToggleSetting label="Maintenance Mode" description="Take the platform offline for maintenance" defaultOn={false} />
          <ToggleSetting label="Allow Student Self-Registration" description="Students can create accounts themselves" defaultOn={true} />
        </div>

        {/* Danger zone */}
        <div className="settings-section" style={{ marginTop: 16, border: '1px solid rgba(239,68,68,0.3)' }}>
          <div className="settings-section-label" style={{ color: 'var(--warning)' }}>⚠️ Danger Zone</div>
          <div style={{ padding: '16px 20px', display: 'flex', gap: 12 }}>
            <button
              className="btn"
              style={{ background: 'var(--warning-light)', color: 'var(--warning)' }}
              onClick={() => { logout(); navigate('/'); }}
            >
              🚪 Logout
            </button>
            <button
              className="btn btn-outline"
              style={{ borderColor: 'var(--warning)', color: 'var(--warning)' }}
              onClick={() => showToast('⚠️ System reset requires confirmation from all administrators')}
            >
              ⚠️ Reset All Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
