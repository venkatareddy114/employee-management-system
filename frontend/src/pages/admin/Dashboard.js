import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../../utils/api';

const fmt = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const COLORS = ['#4f8ef7','#3ecf8e','#f6ad55','#b794f4','#f56565'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/stats').then(r => setStats(r.data));
  }, []);

  if (!stats) return <div className="loading">Loading…</div>;

  return (
    <div>
      <div className="stat-grid">
        {[
          { label: 'Total Employees', value: stats.totalEmployees, sub: `${stats.activeEmployees} active`, color: 'blue' },
          { label: 'Departments',     value: stats.departments,    sub: 'active departments',              color: 'purple' },
          { label: 'Present Today',   value: stats.presentToday,   sub: `${stats.absentToday} absent`,     color: 'green' },
          { label: 'Monthly Payroll', value: fmt(stats.totalPayroll), sub: `${fmt(stats.pendingPayroll)} pending`, color: 'orange' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Attendance Trend (7 Days)</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.attendanceTrend} barSize={16}>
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
          <div className="card-header"><span className="card-title">Employees by Department</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stats.deptStats} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, count }) => `${name} (${count})`} labelLine={false} fontSize={11}>
                {stats.deptStats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#111318', border: '1px solid #252830', borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}