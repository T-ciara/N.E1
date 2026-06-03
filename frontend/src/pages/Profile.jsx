import React, { useState } from 'react';
import { MdPerson, MdLock, MdSave } from 'react-icons/md';
import { userApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, login, token } = useAuth();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ firstName: user?.firstName || '', lastName: user?.lastName || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setMsg({}); setSaving(true);
    try {
      const res = await userApi.put(`/api/users/${user.id}`, form);
      const updated = { ...user, firstName: form.firstName, lastName: form.lastName };
      login(token, updated);
      setMsg({ type: 'success', text: 'Profile updated successfully' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    } finally { setSaving(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) return setMsg({ type: 'error', text: 'Passwords do not match' });
    setMsg({}); setSaving(true);
    try {
      await userApi.put(`/api/users/${user.id}/change-password`, { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setMsg({ type: 'success', text: 'Password changed successfully' });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password' });
    } finally { setSaving(false); }
  };

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  return (
    <div style={{ maxWidth: 600 }}>
      <div className="page-header">
        <div><div className="page-title">My Profile</div><div className="page-subtitle">Manage your account settings</div></div>
      </div>

      <div className="card mb-6">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--fire)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800, color: 'white', flexShrink: 0 }}>
            {initials}
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{user?.firstName} {user?.lastName}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>{user?.email}</div>
            <div style={{ marginTop: 8 }}><span className={`badge ${user?.role === 'admin' ? 'badge-red' : user?.role === 'inspector' ? 'badge-blue' : 'badge-gray'}`}>{user?.role}</span></div>
          </div>
        </div>
      </div>

      <div className="flex-center mb-6" style={{ gap: 8 }}>
        {[{ key: 'profile', icon: <MdPerson />, label: 'Profile Info' }, { key: 'password', icon: <MdLock />, label: 'Change Password' }].map(t => (
          <button key={t.key} className={`btn ${tab === t.key ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setTab(t.key); setMsg({}); }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {msg.text && <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'} mb-4`}>{msg.text}</div>}

      {tab === 'profile' && (
        <div className="card">
          <form onSubmit={handleUpdateProfile}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input className="form-control" value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input className="form-control" value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-control" value={user?.email} disabled style={{ opacity: 0.5 }} />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <input className="form-control" value={user?.role} disabled style={{ opacity: 0.5, textTransform: 'capitalize' }} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}><MdSave /> {saving ? 'Saving...' : 'Save Changes'}</button>
          </form>
        </div>
      )}

      {tab === 'password' && (
        <div className="card">
          <form onSubmit={handleChangePassword}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input className="form-control" type="password" value={pwForm.currentPassword} onChange={e => setPwForm({...pwForm, currentPassword: e.target.value})} placeholder="••••••••" />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input className="form-control" type="password" value={pwForm.newPassword} onChange={e => setPwForm({...pwForm, newPassword: e.target.value})} placeholder="Min. 6 characters" />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input className="form-control" type="password" value={pwForm.confirmPassword} onChange={e => setPwForm({...pwForm, confirmPassword: e.target.value})} placeholder="Repeat new password" />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}><MdLock /> {saving ? 'Changing...' : 'Change Password'}</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Profile;
