import React, { useEffect, useState } from 'react';
import api from '../../utils/api';

const fmt = n => `$${Number(n).toLocaleString()}`;

export default function MySalary() {
  const [salaries, setSalaries] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/salaries').then(r => { setSalaries(r.data); if (r.data.length) setSelected(r.data[0]); });
  }, []);

  return (
    <div>
      <div className="page-header"><div><h2>My Salary</h2><p>Salary history and details</p></div></div>

      <div className="grid-2">
        {/* List */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 14 }}>Pay History</div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {salaries.map(s => (
              <div key={s.id} onClick={() => setSelected(s)}
                style={{ padding:'12px 14px', borderRadius:'var(--radius-sm)', border:`1px solid ${selected?.id===s.id?'var(--accent)':'var(--border)'}`, cursor:'pointer', background: selected?.id===s.id?'rgba(79,142,247,0.08)':'transparent', transition:'all 0.15s' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                  <span style={{ fontWeight:600 }}>{s.month}</span>
                  <span className={`badge ${s.status==='paid'?'badge-green':'badge-orange'}`}>{s.status}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:13 }}>
                  <span className="text-muted">Net Salary</span>
                  <span style={{ fontWeight:700, color:'var(--green)' }}>{fmt(s.netSalary)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail */}
        {selected && (
          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>Slip — {selected.month}</div>
            <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
              {[
                ['Basic Salary', fmt(selected.basicSalary), ''],
                ['HRA', fmt(selected.hra), ''],
                ['Transport Allowance', fmt(selected.transportAllowance), ''],
                ['Gross Salary', fmt(selected.grossSalary), 'bold'],
                ['Tax Deduction', `-${fmt(selected.taxDeduction)}`, 'red'],
                ['PF Deduction', `-${fmt(selected.pfDeduction)}`, 'red'],
                ['Net Salary', fmt(selected.netSalary), 'green-bold'],
              ].map(([k,v,type]) => (
                <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--border)', fontSize:13.5 }}>
                  <span className="text-muted">{k}</span>
                  <span style={{ fontWeight: type.includes('bold')?700:500, color: type.includes('green')?'var(--green)':type.includes('red')?'var(--red)':undefined }}>{v}</span>
                </div>
              ))}
            </div>
            {selected.paidDate && <div className="text-muted text-sm" style={{ marginTop: 12 }}>Paid on {selected.paidDate}</div>}
          </div>
        )}
      </div>
    </div>
  );
}