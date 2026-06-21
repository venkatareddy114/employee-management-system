import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Users } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function Departments() {
  const [depts, setDepts] = useState([]);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);

  const load = () => api.get('/departments').then(r => setDepts(r.data));
  useEffect(() => { load(); }, []);

  const openAdd  = () => { setForm({ name:'', description:'' }); setModal('add'); };
  const openEdit = d  => { setSelected(d); setForm({ name:d.name, description:d.description }); setModal('edit'); };

  const handleSubmit = async e => {
    e.preventDefault(); setLoading(true);
    try {
      if (modal === 'add') { await api.post('/departments', form); toast.success('Department added'); }
      else { await api.put(`/departments/${selected.id}`, form); toast.success('Updated'); }
      setModal(null); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
    finally { setLoading(false); }
  };

  const handleDelete = async d => {
    if (!window.confirm(`Delete ${d.name}?`)) return;
    try { await api.delete(`/departments/${d.id}`); toast.success('Deleted'); load(); }
    catch (err) { toast.error(err.response?.data?.error || 'Error'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h2>Departments</h2><p>{depts.length} departments</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={15} /> New Department</button>
      </div>

      <div className="grid-3">
        {depts.map(d => (
          <div key={d.id} className="card" style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div style={{ width: 40, height: 40, background: 'rgba(79,142,247,0.15)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={18} color="var(--accent)" />
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(d)}><Pencil size={12} /></button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d)}><Trash2 size={12} /></button>
              </div>
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{d.name}</div>
            <div className="text-muted text-sm" style={{ marginBottom: 12 }}>{d.description || 'No description'}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <span className="text-muted">Employees</span>
              <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{d.employeeCount}</span>
            </div>
          </div>
        ))}
      </div>

      {(modal === 'add' || modal === 'edit') && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">{modal === 'add' ? 'New Department' : 'Edit Department'}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}><X size={14} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group"><label className="form-label">Name *</label><input type="text" value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} required /></div>
                <div className="form-group"><label className="form-label">Description</label><textarea value={form.description} onChange={e => setForm(p=>({...p,description:e.target.value}))} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}