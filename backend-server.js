const express = require('express');
const cors    = require('cors');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { departments, users, attendance, salaries, uuidv4 } = require('./backend-db');
const { authenticate, adminOnly, JWT_SECRET } = require('./backend-middleware');

const app = express();
app.use(cors());
app.use(express.json());

// ── AUTH ──────────────────────────────────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: 'Invalid email or password' });
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '8h' });
  const { password: _, ...userOut } = user;
  res.json({ token, user: userOut });
});

app.get('/api/auth/me', authenticate, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  const { password: _, ...userOut } = user;
  res.json(userOut);
});

// ── EMPLOYEES ─────────────────────────────────────────────────────────────
const getEmployees = () => users.filter(u => u.role === 'employee');

app.get('/api/employees', authenticate, (req, res) => {
  const { search, department, status } = req.query;
  let list = getEmployees().map(({ password: _, ...u }) => u);
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(e => e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.employeeId.toLowerCase().includes(q) || e.position.toLowerCase().includes(q));
  }
  if (department) list = list.filter(e => e.departmentId === department);
  if (status)     list = list.filter(e => e.status === status);
  res.json(list);
});

app.get('/api/employees/:id', authenticate, (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  const { password: _, ...userOut } = user;
  res.json(userOut);
});

app.post('/api/employees', authenticate, adminOnly, (req, res) => {
  const { name, email, position, departmentId, phone, address, joinDate, salary } = req.body;
  if (!name || !email || !position || !departmentId) return res.status(400).json({ error: 'Missing required fields' });
  if (users.find(u => u.email === email)) return res.status(400).json({ error: 'Email already exists' });
  const newEmp = {
    id: uuidv4(), employeeId: `EMP${String(getEmployees().length + 1).padStart(3,'0')}`,
    name, email, password: bcrypt.hashSync('emp123', 10), role: 'employee', position, departmentId,
    phone: phone || '', address: address || '',
    joinDate: joinDate || new Date().toISOString().split('T')[0],
    salary: parseInt(salary) || 50000, status: 'active',
    avatar: name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase(),
  };
  users.push(newEmp);
  const { password: _, ...out } = newEmp;
  res.status(201).json(out);
});

app.put('/api/employees/:id', authenticate, (req, res) => {
  const idx = users.findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  if (req.user.role !== 'admin' && req.user.id !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  const allowed = req.user.role === 'admin'
    ? ['name','email','position','departmentId','phone','address','joinDate','salary','status']
    : ['phone','address'];
  allowed.forEach(k => { if (req.body[k] !== undefined) users[idx][k] = req.body[k]; });
  if (req.body.name) users[idx].avatar = req.body.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase();
  const { password: _, ...out } = users[idx];
  res.json(out);
});

app.delete('/api/employees/:id', authenticate, adminOnly, (req, res) => {
  const idx = users.findIndex(u => u.id === req.params.id && u.role === 'employee');
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  users.splice(idx, 1);
  res.json({ message: 'Deleted' });
});

// ── DEPARTMENTS ───────────────────────────────────────────────────────────
app.get('/api/departments', authenticate, (req, res) => {
  res.json(departments.map(d => ({ ...d, employeeCount: users.filter(u => u.departmentId === d.id && u.role === 'employee').length })));
});

app.post('/api/departments', authenticate, adminOnly, (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  if (departments.find(d => d.name.toLowerCase() === name.toLowerCase())) return res.status(400).json({ error: 'Already exists' });
  const dept = { id: uuidv4(), name, description: description || '', createdAt: new Date().toISOString().split('T')[0] };
  departments.push(dept);
  res.status(201).json({ ...dept, employeeCount: 0 });
});

app.put('/api/departments/:id', authenticate, adminOnly, (req, res) => {
  const idx = departments.findIndex(d => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  ['name','description'].forEach(k => { if (req.body[k] !== undefined) departments[idx][k] = req.body[k]; });
  res.json({ ...departments[idx], employeeCount: users.filter(u => u.departmentId === departments[idx].id && u.role === 'employee').length });
});

app.delete('/api/departments/:id', authenticate, adminOnly, (req, res) => {
  const idx = departments.findIndex(d => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  if (users.some(u => u.departmentId === req.params.id)) return res.status(400).json({ error: 'Department has employees' });
  departments.splice(idx, 1);
  res.json({ message: 'Deleted' });
});

// ── ATTENDANCE ────────────────────────────────────────────────────────────
app.get('/api/attendance', authenticate, (req, res) => {
  const { employeeId, date, month, status } = req.query;
  let list = [...attendance];
  if (req.user.role === 'employee') list = list.filter(a => a.employeeId === req.user.id);
  else if (employeeId) list = list.filter(a => a.employeeId === employeeId);
  if (date)   list = list.filter(a => a.date === date);
  if (month)  list = list.filter(a => a.date.startsWith(month));
  if (status) list = list.filter(a => a.status === status);
  res.json(list.map(a => {
    const emp = users.find(u => u.id === a.employeeId);
    return { ...a, employeeName: emp?.name, employeeAvatar: emp?.avatar };
  }).sort((a,b) => b.date.localeCompare(a.date)));
});

app.post('/api/attendance/checkin', authenticate, (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const existing = attendance.find(a => a.employeeId === req.user.id && a.date === today);
  if (existing?.checkIn) return res.status(400).json({ error: 'Already checked in today' });
  const now = new Date().toISOString();
  const status = new Date().getHours() >= 10 ? 'late' : 'present';
  if (existing) { existing.checkIn = now; existing.status = status; return res.json(existing); }
  const record = { id: uuidv4(), employeeId: req.user.id, date: today, status, checkIn: now, checkOut: null, notes: '' };
  attendance.push(record);
  res.status(201).json(record);
});

app.post('/api/attendance/checkout', authenticate, (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const record = attendance.find(a => a.employeeId === req.user.id && a.date === today);
  if (!record?.checkIn) return res.status(400).json({ error: 'Not checked in yet' });
  if (record.checkOut)  return res.status(400).json({ error: 'Already checked out' });
  record.checkOut = new Date().toISOString();
  res.json(record);
});

app.get('/api/attendance/today', authenticate, (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  res.json(attendance.find(a => a.employeeId === req.user.id && a.date === today) || null);
});

app.put('/api/attendance/:id', authenticate, adminOnly, (req, res) => {
  const idx = attendance.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  ['status','checkIn','checkOut','notes'].forEach(k => { if (req.body[k] !== undefined) attendance[idx][k] = req.body[k]; });
  res.json(attendance[idx]);
});

// ── SALARIES ──────────────────────────────────────────────────────────────
app.get('/api/salaries', authenticate, (req, res) => {
  const { employeeId, month } = req.query;
  let list = [...salaries];
  if (req.user.role === 'employee') list = list.filter(s => s.employeeId === req.user.id);
  else if (employeeId) list = list.filter(s => s.employeeId === employeeId);
  if (month) list = list.filter(s => s.month === month);
  res.json(list.map(s => {
    const emp = users.find(u => u.id === s.employeeId);
    return { ...s, employeeName: emp?.name, employeeAvatar: emp?.avatar, position: emp?.position };
  }).sort((a,b) => b.month.localeCompare(a.month)));
});

app.post('/api/salaries', authenticate, adminOnly, (req, res) => {
  const { employeeId, month, basicSalary } = req.body;
  if (!employeeId || !month || !basicSalary) return res.status(400).json({ error: 'Missing fields' });
  if (salaries.find(s => s.employeeId === employeeId && s.month === month)) return res.status(400).json({ error: 'Record exists' });
  const basic = parseInt(basicSalary), hra = Math.round(basic*0.2), transport = 2000;
  const gross = basic+hra+transport, tax = Math.round(gross*0.12), pf = Math.round(basic*0.05);
  const record = { id: uuidv4(), employeeId, month, basicSalary: basic, hra, transportAllowance: transport, grossSalary: gross, taxDeduction: tax, pfDeduction: pf, netSalary: gross-tax-pf, status: 'pending', paidDate: null };
  salaries.push(record);
  res.status(201).json(record);
});

app.put('/api/salaries/:id/pay', authenticate, adminOnly, (req, res) => {
  const idx = salaries.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  salaries[idx].status = 'paid';
  salaries[idx].paidDate = new Date().toISOString().split('T')[0];
  res.json(salaries[idx]);
});

// ── STATS ─────────────────────────────────────────────────────────────────
app.get('/api/stats', authenticate, adminOnly, (req, res) => {
  const empList    = users.filter(u => u.role === 'employee');
  const today      = new Date().toISOString().split('T')[0];
  const thisMonth  = today.slice(0,7);
  const presentToday   = attendance.filter(a => a.date === today && a.status === 'present').length;
  const absentToday    = attendance.filter(a => a.date === today && a.status === 'absent').length;
  const monthSalaries  = salaries.filter(s => s.month === thisMonth);
  const totalPayroll   = monthSalaries.reduce((s,x) => s+x.netSalary, 0);
  const pendingPayroll = monthSalaries.filter(s => s.status==='pending').reduce((s,x) => s+x.netSalary, 0);
  const deptStats = departments.map(d => ({ name: d.name, count: empList.filter(e => e.departmentId === d.id).length }));
  const trend = [];
  let dd = new Date(), count = 0;
  while (count < 7) {
    if (dd.getDay() !== 0 && dd.getDay() !== 6) {
      const ds = dd.toISOString().split('T')[0];
      const recs = attendance.filter(a => a.date === ds);
      trend.push({ date: ds, present: recs.filter(a=>a.status==='present').length, absent: recs.filter(a=>a.status==='absent').length, late: recs.filter(a=>a.status==='late').length });
      count++;
    }
    dd.setDate(dd.getDate()-1);
  }
  res.json({ totalEmployees: empList.length, activeEmployees: empList.filter(e=>e.status==='active').length, departments: departments.length, presentToday, absentToday, totalPayroll, pendingPayroll, deptStats, attendanceTrend: trend.reverse() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅  Backend running → http://localhost:${PORT}`));