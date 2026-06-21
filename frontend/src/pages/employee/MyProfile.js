import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const avatarColors = ['', 'green', 'orange', 'purple', 'red'];
const pick = name => avatarColors[(name?.charCodeAt(0)||0) % avatarColors.length];

export default function MyProfile() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm]   = useState({ phone: user?.phone || '', address: user?.address || '' });
  const [loading, setLoading] = useState(false);

  const handleSave = async e => {
    e.preventDefault(); setLoading(true);
    try {
      await api.put(`/employees/${user.id}`, form);
      await refreshUser();
      toast.success('Profile updated');
      setEditing(false);
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:20 }}>
          <div className={`avatar xl ${pick(user?.name)}`}>{user?.avatar}</div>
          <div>
            <div style={{ fontWeight:800, fontSize:20, fontFamily:'var(--font-head)' }}>{user?.name}</div>
            <div className="text-muted">{user?.position}</div>
            <div style={{ marginTop:6, display:'flex', gap:8 }}>
              <span className="badge badge-blue">{user?.employeeId}</span>
              <span className="badge badge-green">{user?.status}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Profile Information</span>
          {!editing && <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>Edit</button>}
        </div>

        {!editing ? (
          <div>
            {[
              ['Email', user?.email],
              ['Phone', user?.phone || '—'],
              ['Address', user?.address || '—'],
              ['Join Date', user?.joinDate],
            ].map(([k,v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--border)', fontSize:13.5 }}>
                <span className="text-muted">{k}</span>
                <span style={{ fontWeight:500 }}>{v}</span>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSave} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div className="form-group"><label className="form-label">Phone</label><input type="tel" value={form.phone} onChange={e => setForm(p=>({...p,phone:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Address</label><textarea value={form.address} onChange={e => setForm(p=>({...p,address:e.target.value}))} /></div>
            <div style={{ display:'flex', gap:10 }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Save Changes'}</button>
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}