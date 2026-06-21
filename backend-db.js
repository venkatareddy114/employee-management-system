const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const departments = [
  { id: 'dept-1', name: 'Engineering',     description: 'Software development and architecture', createdAt: '2023-01-01' },
  { id: 'dept-2', name: 'Marketing',       description: 'Brand and growth initiatives',          createdAt: '2023-01-01' },
  { id: 'dept-3', name: 'Human Resources', description: 'Talent and culture',                    createdAt: '2023-01-01' },
  { id: 'dept-4', name: 'Finance',         description: 'Accounting and financial planning',      createdAt: '2023-01-01' },
  { id: 'dept-5', name: 'Operations',      description: 'Day-to-day business operations',         createdAt: '2023-01-01' },
];

const adminPasswordHash = bcrypt.hashSync('admin123', 10);
const empPasswordHash   = bcrypt.hashSync('emp123',   10);

const employees = [
  { id: 'emp-1', employeeId: 'EMP001', name: 'Venkata reddy',  email: 'reddy@kvr.com', password: empPasswordHash, role: 'employee', position: 'Senior Developer',   departmentId: 'dept-1', phone: '+919876345076', address: '123 Oak Street',    joinDate: '2022-03-15', salary: 95000, status: 'active', avatar: 'VR' },
  { id: 'emp-2', employeeId: 'EMP002', name: 'Nishant sundar',   email: 'sundar@kvr.com',   password: empPasswordHash, role: 'employee', position: 'Marketing Manager',  departmentId: 'dept-2', phone: '+917832509498', address: '456 Maple Ave',      joinDate: '2021-07-01', salary: 78000, status: 'active', avatar: 'NS' },
  { id: 'emp-3', employeeId: 'EMP003', name: 'Vipraj kumar',    email: 'kumar@kvr.com', password: empPasswordHash, role: 'employee', position: 'HR Specialist',      departmentId: 'dept-3', phone: '+918179611956', address: '789 Pine Road',     joinDate: '2023-01-10', salary: 62000, status: 'active', avatar: 'VK' },
  { id: 'emp-4', employeeId: 'EMP004', name: 'Nihil rao',      email: 'rao@kvr.com', password: empPasswordHash, role: 'employee', position: 'Financial Analyst',  departmentId: 'dept-4', phone: '918374269834', address: '321 Elm Boulevard', joinDate: '2022-09-20', salary: 85000, status: 'active', avatar: 'NR' },
  { id: 'emp-5', employeeId: 'EMP005', name: 'Suryansh roy',   email: 'roy@kvr.com',   password: empPasswordHash, role: 'employee', position: 'Operations Lead',    departmentId: 'dept-5', phone: '+917843623975', address: '654 Birch Lane',    joinDate: '2021-11-05', salary: 72000, status: 'active', avatar: 'SR' },
];

const users = [
  { id: 'admin-1', employeeId: 'ADMIN001', name: 'Chandra reddy', email: 'chandra@kvr.com', password: adminPasswordHash, role: 'admin', position: 'System Administrator', departmentId: 'dept-3', phone: '+917645398564', address: '1 Corporate HQ', joinDate: '2020-01-01', salary: 120000, status: 'active', avatar: 'CR' },
  ...employees,
];

// Generate 60 days attendance
const attendance = [];
const today = new Date();
employees.forEach(emp => {
  for (let d = 59; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    const dow = date.getDay();
    if (dow === 0 || dow === 6) continue;
    const dateStr = date.toISOString().split('T')[0];
    const rand = Math.random();
    let status = 'present', checkIn = null, checkOut = null;
    if (rand < 0.05)      status = 'absent';
    else if (rand < 0.12) status = 'late';
    else if (rand < 0.17) status = 'half-day';
    if (status !== 'absent') {
      const inHour  = status === 'late' ? 10 : 9;
      const inMin   = Math.floor(Math.random() * 30);
      const outHour = status === 'half-day' ? 14 : 17 + Math.floor(Math.random() * 2);
      const outMin  = Math.floor(Math.random() * 60);
      checkIn  = `${dateStr}T${String(inHour).padStart(2,'0')}:${String(inMin).padStart(2,'0')}:00`;
      checkOut = `${dateStr}T${String(outHour).padStart(2,'0')}:${String(outMin).padStart(2,'0')}:00`;
    }
    attendance.push({ id: uuidv4(), employeeId: emp.id, date: dateStr, status, checkIn, checkOut, notes: status === 'absent' ? 'No show' : '' });
  }
});

// Generate 6 months salary
const salaries = [];
employees.forEach(emp => {
  for (let m = 5; m >= 0; m--) {
    const d = new Date(today.getFullYear(), today.getMonth() - m, 1);
    const monthYear = `INR{d.getFullYear()}-INR{String(d.getMonth()+1).padStart(2,'0')}`;
    const basic = emp.salary;
    const hra = Math.round(basic * 0.2);
    const transport = 2000;
    const gross = basic + hra + transport;
    const tax = Math.round(gross * 0.12);
    const pf  = Math.round(basic * 0.05);
    const net = gross - tax - pf;
    salaries.push({ id: uuidv4(), employeeId: emp.id, month: monthYear, basicSalary: basic, hra, transportAllowance: transport, grossSalary: gross, taxDeduction: tax, pfDeduction: pf, netSalary: net, status: m > 0 ? 'paid' : 'pending', paidDate: m > 0 ? `INR{monthYear}-28` : null });
  }
});

module.exports = { departments, users, attendance, salaries, uuidv4 };