import React, { useState } from 'react';
import { LayoutDashboard, Users, Building2, Clock, DollarSign, BarChart2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Dashboard from './admin/Dashboard';
import Employees from './admin/Employees';
import Departments from './admin/Departments';
import Attendance from './admin/Attendance';
import Salaries from './admin/Salaries';
import Reports from './admin/Reports';

const NAV = [
  { id: 'dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
  { id: 'employees',   label: 'Employees',   icon: Users },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'attendance',  label: 'Attendance',  icon: Clock },
  { id: 'salaries',    label: 'Salaries',    icon: DollarSign },
  { id: 'reports',     label: 'Reports',     icon: BarChart2 },
];

const PAGE_TITLES = { dashboard: 'Dashboard', employees: 'Employees', departments: 'Departments', attendance: 'Attendance', salaries: 'Salaries', reports: 'Reports' };

export default function AdminShell() {
  const [page, setPage] = useState('dashboard');

  const renderPage = () => {
    switch (page) {
      case 'dashboard':   return <Dashboard />;
      case 'employees':   return <Employees />;
      case 'departments': return <Departments />;
      case 'attendance':  return <Attendance />;
      case 'salaries':    return <Salaries />;
      case 'reports':     return <Reports />;
      default:            return <Dashboard />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar page={page} setPage={setPage} navItems={NAV} />
      <main className="main">
        <div className="topbar">
          <span className="page-title">{PAGE_TITLES[page]}</span>
        </div>
        <div className="content">{renderPage()}</div>
      </main>
    </div>
  );
}