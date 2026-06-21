import React, { useState } from 'react';
import { User, Clock, DollarSign } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import MyProfile from './employee/MyProfile';
import MyAttendance from './employee/MyAttendance';
import MySalary from './employee/MySalary';

const NAV = [
  { id: 'profile',    label: 'My Profile',    icon: User },
  { id: 'attendance', label: 'Attendance',    icon: Clock },
  { id: 'salary',     label: 'Salary',        icon: DollarSign },
];

const TITLES = { profile: 'My Profile', attendance: 'Attendance', salary: 'My Salary' };

export default function EmployeeShell() {
  const [page, setPage] = useState('profile');

  const renderPage = () => {
    switch (page) {
      case 'profile':    return <MyProfile />;
      case 'attendance': return <MyAttendance />;
      case 'salary':     return <MySalary />;
      default:           return <MyProfile />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar page={page} setPage={setPage} navItems={NAV} />
      <main className="main">
        <div className="topbar">
          <span className="page-title">{TITLES[page]}</span>
        </div>
        <div className="content">{renderPage()}</div>
      </main>
    </div>
  );
}