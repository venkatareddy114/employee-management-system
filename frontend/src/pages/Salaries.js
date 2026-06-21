import React, { useEffect, useState } from 'react';
import { CheckCircle } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const fmt = n => `$${Number(n).toLocaleString()}`;

export default function Salaries() {
  const [salaries, setSalaries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [filters, setFilters] = useState({ employeeId:'', month: new Date().toISOString().slice(0,7) });

  const load = () => {
    const params = {};
    if (filters.employeeId) params.employeeId = filters.employeeId;
    if (filters.month)      params.month      = filters.month;
    api.get('/salaries', { params }).then(r => setSalaries(r.data));
  };

  useEffect(() => { load(); }, [filters]);
  useEffect(() => { api.get('/employees').then(r => setEmployees(r.data)); }, []);

  const handlePay = async id => {
    try { await api.put(`/salaries/${id}/pay`); toast.success('Marked as paid'); load(); }
    catch (err) { toast.error(err.response?.data?.error || 'Error'); }
  };

  const total = salaries.reduce((s,x) => s+x.netSalary, 0);
  const pending = salaries.filter(s=>s.status==='pending').reduce((s,x)=>s+x.netSalary,0);

  return (
    <div>
      <div className="page-header"><div><h2>Salaries</h2><p>{salaries.length} records</p></div></div>

      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 20 }}>
        <div className="stat-card blue"><div className="stat-label">Total Payroll</div><div className="stat-value" style={{fontSize:20}}>{fmt(total)}</div></div>
        <div className="stat-card orange"><div className="stat-label">Pending</div><div className="stat-value" style={{fontSize:20}}>{fmt(pending)}</div></div>
        <div className="stat-card green"><div className="stat-label">Paid</div><div className="stat-value" style={{fontSize:20}}>{fmt(total-pending)}</div></div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display:'flex', gap:12 }}>
          <select value={filters.employeeId} onChange={e => setFilters(p=>({...p,employeeId:e.target.value}))} style={{width:200}}>
            <option value="">All Employees</option>
            {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <input type="month" value={filters.month} onChange={e => setFilters(p=>({...p,month:e.target.value}))} style={{width:160}} />
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Employee</th><th>Month</th><th>Basic</th><th>Gross</th><th>Deductions</th><th>Net</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {salaries.map(s => (
                <tr key={s.id}>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <div className="avatar sm">{s.employeeAvatar}</div>
                      <div>
                        <div style={{fontWeight:500}}>{s.employeeName}</div>
                        <div className="text-muted text-sm">{s.position}</div>
                      </div>
                    </div>
                  </td>
                  <td>{s.month}</td>
                  <td>{fmt(s.basicSalary)}</td>
                  <td>{fmt(s.grossSalary)}</td>
                  <td className="text-danger">-{fmt(s.taxDeduction + s.pfDeduction)}</td>
                  <td style={{fontWeight:700, color:'var(--green)'}}>{fmt(s.netSalary)}</td>
                  <td><span className={`badge ${s.status==='paid'?'badge-green':'badge-orange'}`}>{s.status}</span></td>
                  <td>
                    {s.status === 'pending'
                      ? <button className="btn btn-success btn-sm" onClick={() => handlePay(s.id)}><CheckCircle size={13}/> Pay</button>
                      : <span className="text-muted text-sm">{s.paidDate}</span>
                    }
                  </td>
                </tr>
              ))}
              {salaries.length === 0 && <tr><td colSpan={8}><div className="empty-state"><p>No records</p></div></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}