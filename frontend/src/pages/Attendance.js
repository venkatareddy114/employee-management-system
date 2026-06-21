import React, { useEffect, useState } from 'react';
import api from '../../utils/api';

const statusBadge = s => ({ present:'badge-green', absent:'badge-red', late:'badge-orange', 'half-day':'badge-purple' }[s]||'badge-gray');
const fmt = iso => iso ? new Date(iso).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) : '—';

export default function Attendance() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [filters, setFilters] = useState({ employeeId:'', month: new Date().toISOString().slice(0,7) });

  const load = () => {
    const params = {};
    if (filters.employeeId) params.employeeId = filters.employeeId;
    if (filters.month)      params.month      = filters.month;
    api.get('/attendance', { params }).then(r => setRecords(r.data));
  };

  useEffect(() => { load(); }, [filters]);
  useEffect(() => { api.get('/employees').then(r => setEmployees(r.data)); }, []);

  const summary = {
    present:  records.filter(r=>r.status==='present').length,
    absent:   records.filter(r=>r.status==='absent').length,
    late:     records.filter(r=>r.status==='late').length,
    halfDay:  records.filter(r=>r.status==='half-day').length,
  };

  return (
    <div>
      <div className="page-header"><div><h2>Attendance</h2><p>{records.length} records</p></div></div>

      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        {[['Present','green',summary.present],['Absent','red',summary.absent],['Late','orange',summary.late],['Half Day','purple',summary.halfDay]].map(([l,c,v])=>(
          <div key={l} className={`stat-card ${c}`}><div className="stat-label">{l}</div><div className="stat-value">{v}</div></div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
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
            <thead><tr><th>Employee</th><th>Date</th><th>Status</th><th>Check In</th><th>Check Out</th><th>Hours</th></tr></thead>
            <tbody>
              {records.map(r => {
                let hours = '—';
                if (r.checkIn && r.checkOut) {
                  const h = (new Date(r.checkOut) - new Date(r.checkIn)) / 3600000;
                  hours = h.toFixed(1) + 'h';
                }
                return (
                  <tr key={r.id}>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:8}}>
                        <div className="avatar sm">{r.employeeAvatar}</div>
                        <span style={{fontWeight:500}}>{r.employeeName}</span>
                      </div>
                    </td>
                    <td>{r.date}</td>
                    <td><span className={`badge ${statusBadge(r.status)}`}>{r.status}</span></td>
                    <td>{fmt(r.checkIn)}</td>
                    <td>{fmt(r.checkOut)}</td>
                    <td>{hours}</td>
                  </tr>
                );
              })}
              {records.length === 0 && <tr><td colSpan={6}><div className="empty-state"><p>No records</p></div></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
