import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EmployeeList from './pages/EmployeeList';
import AttendanceReport from './pages/AttendanceReport';
import ScheduleList from './pages/ScheduleList';
import LeaveRequest from './pages/LeaveRequest';
import DepartmentList from './pages/DepartmentList';
import MainLayout from './layouts/MainLayout';
import UserManagement from './pages/UserManagement';
import RoleManagement from './pages/RoleManagement';
import AuditLogs from './pages/AuditLogs';

import Attendance from './pages/Attendance';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            {/* Add more routes here */}
            <Route path="employees" element={<EmployeeList />} />
            <Route path="schedules" element={<ScheduleList />} />
            <Route path="departments" element={<DepartmentList />} />
            <Route path="leaves" element={<LeaveRequest />} />
            <Route path="reports" element={<AttendanceReport />} />
            <Route path="users" element={<UserManagement />} />
              <Route path="roles" element={<RoleManagement />} />
              <Route path="audit-logs" element={<AuditLogs />} />
            <Route path="settings" element={<div>Halaman Pengaturan (Coming Soon)</div>} />
            <Route path="attendance" element={<Attendance />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
