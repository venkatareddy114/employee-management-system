import React, { useEffect, useState, useCallback } from 'react';
import { LogIn, LogOut } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const statusBadge = s => ({ present:'badge-green', absent:'badge-red', late:'badge-orange', 'half-day':'badge-purple' }[s]||'badge-gray');
const fmt = iso => iso ? new Date(iso).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) : '—';

export default function MyAttendance() {
  const [records, setRecords] = useState([]);
  const [today, setToday] = useState(null);
  const [month, setMonth] = useState(new Date().toISOString().slice(0,7));
  const [loading, setLoading] = useState('');

  const loadToday = useCallback(() => api.get('/attendance/today').then(r => setToday(r.data)), []);
  const loadRecords = useCallback(() => api.get('/attendance', { params:{ month } }).then(r => setRecords(r.data)), [month]);

  useEffect(() => { loadToday(); }, [loadToday]);
  useEffect(() => { loadRecords(); }, [loadRecords]);

  const handleCheckIn = async () => {
    setLoading('in');
    try { await api.post('/attendance/checkin'); toast.success('Checked in!'); await loadToday(); await loadRecords(); }
    catch (err) { toast.error(err.response?.data?.error || 'Error'); }
    finally { setLoading(''); }
  };

  const handleCheckOut = async () => {
    setLoading('out');
    try { await api.post('/attendance/checkout'); toast.success('Checked out!'); await loadToday(); await loadRecords(); }
    catch (err) { toast.error(err.response?.data?.error || 'Error'); }
    finally { setLoading(''); }
  };

  const summary = { present: records.filter(r=>r.status==='present').length, late: records.filter(r=>r.status==='late').length, absent: records.filter(r=>r.status==='absent').length };

  return (
    <div>
      {/* Today's Actions */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>Today — {new Date().toDateString()}</div>
        <div style={{ display:'flex', gap:14, alignItems:'center', flexWrap:'wrap' }}>
          <button className="btn btn-success" onClick={handleCheckIn} disabled={!!today?.checkIn || loading==='in'}>
            <LogIn size={15} /> {today?.checkIn ? `In: ${fmt(today.checkIn)}` : 'Check In'}
          </button>
          <button className="btn btn-danger" onClick={handleCheckOut} disabled={!today?.checkIn || !!today?.checkOut || loading==='out'}>
            <LogOut size={15} /> {today?.checkOut ? `Out: ${fmt(today.checkOut)}` : 'Check Out'}
          </button>
          {today?.status && <span className={`badge ${statusBadge(today.status)}`}>{today.status}</span>}
        </div>
      </div>

      {/* Summary */}
      <div className="stat-grid" style={{ gridTemplateColumns:'repeat(3,1fr)', marginBottom:20 }}>
        <div className="stat-card green"><div className="stat-label">Present</div><div className="stat-value">{summary.present}</div></div>
        <div className="stat-card orange"><div className="stat-label">Late</div><div className="stat-value">{summary.late}</div></div>
        <div className="stat-card red"><div className="stat-label">Absent</div><div className="stat-value">{summary.absent}</div></div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <input type="month" value={month} onChange={e => setMonth(e.target.value)} style={{ width: 160 }} />
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Status</th><th>Check In</th><th>Check Out</th><th>Hours</th></tr></thead>
            <tbody>
              {records.map(r => {
                let hours = '—';
                if (r.checkIn && r.checkOut) hours = ((new Date(r.checkOut)-new Date(r.checkIn))/3600000).toFixed(1)+'h';
                return (
                  <tr key={r.id}>
                    <td>{r.date}</td>
                    <td><span className={`badge ${statusBadge(r.status)}`}>{r.status}</span></td>
                    <td>{fmt(r.checkIn)}</td>
                    <td>{fmt(r.checkOut)}</td>
                    <td>{hours}</td>
                  </tr>
                );
              })}
              {records.length === 0 && <tr><td colSpan={5}><div className="empty-state"><p>No records found</p></div></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}