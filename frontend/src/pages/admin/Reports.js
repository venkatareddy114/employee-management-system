import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import api from '../../utils/api';

const fmt = n => `$${Number(n).toLocaleString()}`;

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [salaries, setSalaries] = useState([]);

  useEffect(() => {
    api.get('/stats').then(r => setStats(r.data));
    api.get('/salaries').then(r => setSalaries(r.data));
  }, []);

  if (!stats) return <div className="loading">Loading…</div>;

  // Payroll by month
  const payrollByMonth = {};
  salaries.forEach(s => {
    if (!payrollByMonth[s.month]) payrollByMonth[s.month] = 0;
    payrollByMonth[s.month] += s.netSalary;
  });
  const payrollData = Object.entries(payrollByMonth).sort().map(([month, total]) => ({ month: month.slice(5), total }));

  return (
    <div>
      <div className="page-header"><div><h2>Reports</h2><p>Analytics and insights</p></div></div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Attendance Trend</span></div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats.attendanceTrend} barSize={14}>
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5c6478' }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 11, fill: '#5c6478' }} />
              <Tooltip contentStyle={{ background: '#111318', border: '1px solid #252830', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="present" fill="#3ecf8e" radius={[4,4,0,0]} name="Present" />
              <Bar dataKey="late"    fill="#f6ad55" radius={[4,4,0,0]} name="Late" />
              <Bar dataKey="absent"  fill="#f56565" radius={[4,4,0,0]} name="Absent" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Monthly Payroll</span></div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={payrollData}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5c6478' }} />
              <YAxis tick={{ fontSize: 11, fill: '#5c6478' }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: '#111318', border: '1px solid #252830', borderRadius: 8, fontSize: 12 }} formatter={v => fmt(v)} />
              <Line type="monotone" dataKey="total" stroke="#4f8ef7" strokeWidth={2} dot={{ fill: '#4f8ef7', r: 4 }} name="Payroll" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Department Overview</span></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Department</th><th>Employees</th></tr></thead>
            <tbody>
              {stats.deptStats.map(d => (
                <tr key={d.name}>
                  <td style={{fontWeight:500}}>{d.name}</td>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ flex:1, height:6, background:'var(--bg3)', borderRadius:99 }}>
                        <div style={{ width:`${(d.count/stats.totalEmployees)*100}%`, height:'100%', background:'var(--accent)', borderRadius:99 }} />
                      </div>
                      <span style={{ fontWeight:700, width:20, textAlign:'right' }}>{d.count}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}