import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import AdminShell from './pages/AdminShell';
import EmployeeShell from './pages/EmployeeShell';

const AppRouter = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading…</div>;
  if (!user) return <Login />;
  return user.role === 'admin' ? <AdminShell /> : <EmployeeShell />;
};

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" toastOptions={{ style: { background: '#191c23', color: '#e8eaf0', border: '1px solid #252830' } }} />
      <AppRouter />
    </AuthProvider>
  );
}