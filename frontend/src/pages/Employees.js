import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const EMPTY = { name:'', email:'', position:'', departmentId:'', phone:'', address:'', joinDate:'', salary:'' };
const avatarColors = ['', 'green', 'orange', 'purple', 'red'];
const pick = name => avatarColors[(name?.charCodeAt(0)||0) % avatarColors.length];

const statusBadge = s => ({ active: 'badge-green', inactive: 'badge-gray', terminated: 'badge-red' }[s] || 'badge-gray');

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'view'
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    const params = {};
    if (search) params.search = search;
    if (deptFilter) params.department = deptFilter;
    api.get('/employees', { params }).then(r => setEmployees(r.data));
  }, [search, deptFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { api.get('/departments').then(r => setDepartments(r.data)); }, []);

  const deptName = id => departments.find(d => d.id === id)?.name || '—';

  const openAdd = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = emp => { setSelected(emp); setForm({ name:emp.name, email:emp.email, position:emp.position, departmentId:emp.departmentId, phone:emp.phone, address:emp.address, joinDate:emp.joinDate, salary:emp.salary }); setModal('edit'); };
  const openView = emp => { setSelected(emp); setModal('view'); };

  const handleSubmit = async e => {
    e.preventDefault(); setLoading(true);
    try {
      if (modal === 'add') { await api.post('/employees', form); toast.success('Employee added'); }
      else { await api.put(`/employees/${selected.id}`, form); toast.success('Employee updated'); }
      setModal(null); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
    finally { setLoading(false); }
  };

  const handleDelete = async emp => {
    if (!window.confirm(`Delete ${emp.name}?`)) return;
    try { await api.delete(`/employees/${emp.id}`); toast.success('Deleted'); load(); }
    catch (err) { toast.error(err.response?.data?.error || 'Error'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Employees</h2>
          <p>{employees.length} total employees</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={15} /> Add Employee</button>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
            <Search size={14} />
            <input placeholder="Search by name, email, ID…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} style={{ width: 180 }}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Employee</th><th>ID</th><th>Department</th><th>Position</th><th>Join Date</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map(emp => (
                <tr key={emp.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className={`avatar sm ${pick(emp.name)}`}>{emp.avatar}</div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{emp.name}</div>
                        <div className="text-muted text-sm">{emp.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><code style={{ fontSize: 12, color: 'var(--text2)' }}>{emp.employeeId}</code></td>
                  <td>{deptName(emp.departmentId)}</td>
                  <td>{emp.position}</td>
                  <td>{emp.joinDate}</td>
                  <td><span className={`badge ${statusBadge(emp.status)}`}>{emp.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openView(emp)}>View</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(emp)}><Pencil size={13} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(emp)}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr><td colSpan={7}><div className="empty-state"><p>No employees found</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <span className="modal-title">{modal === 'add' ? 'Add Employee' : 'Edit Employee'}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}><X size={14} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group"><label className="form-label">Full Name *</label><input type="text" value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} required /></div>
                  <div className="form-group"><label className="form-label">Email *</label><input type="email" value={form.email} onChange={e => setForm(p=>({...p,email:e.target.value}))} required /></div>
                  <div className="form-group"><label className="form-label">Position *</label><input type="text" value={form.position} onChange={e => setForm(p=>({...p,position:e.target.value}))} required /></div>
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <select value={form.departmentId} onChange={e => setForm(p=>({...p,departmentId:e.target.value}))} required>
                      <option value="">Select department</option>
                      {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label className="form-label">Phone</label><input type="tel" value={form.phone} onChange={e => setForm(p=>({...p,phone:e.target.value}))} /></div>
                  <div className="form-group"><label className="form-label">Salary ($)</label><input type="number" value={form.salary} onChange={e => setForm(p=>({...p,salary:e.target.value}))} /></div>
                  <div className="form-group"><label className="form-label">Join Date</label><input type="date" value={form.joinDate} onChange={e => setForm(p=>({...p,joinDate:e.target.value}))} /></div>
                </div>
                <div className="form-group"><label className="form-label">Address</label><textarea value={form.address} onChange={e => setForm(p=>({...p,address:e.target.value}))} rows={2} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {modal === 'view' && selected && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Employee Details</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}><X size={14} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
                <div className={`avatar lg ${pick(selected.name)}`}>{selected.avatar}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 17 }}>{selected.name}</div>
                  <div className="text-muted">{selected.position}</div>
                  <span className={`badge ${statusBadge(selected.status)}`} style={{ marginTop: 4, display: 'inline-flex' }}>{selected.status}</span>
                </div>
              </div>
              <hr className="divider" />
              {[
                ['Employee ID', selected.employeeId],
                ['Email', selected.email],
                ['Phone', selected.phone || '—'],
                ['Department', deptName(selected.departmentId)],
                ['Join Date', selected.joinDate],
                ['Salary', `$${selected.salary?.toLocaleString()}`],
                ['Address', selected.address || '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 13.5 }}>
                  <span className="text-muted">{k}</span>
                  <span style={{ fontWeight: 500 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}