import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import EmployeeDashboard from './pages/EmployeeDashboard.jsx';
import TimesheetPage from './pages/TimesheetPage.jsx';
import LeavePage from './pages/LeavePage.jsx';
import HolidaysPage from './pages/HolidaysPage.jsx';
import PayrollPage from './pages/PayrollPage.jsx';
import TemplatesPage from './pages/TemplatesPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import EmployeeManagement from './pages/EmployeeManagement.jsx';
import AttendanceManagement from './pages/AttendanceManagement.jsx';
import TimesheetApproval from './pages/TimesheetApproval.jsx';
import LeaveApproval from './pages/LeaveApproval.jsx';
import HolidayManagement from './pages/HolidayManagement.jsx';
import ProjectManagement from './pages/ProjectManagement.jsx';
import PayrollManagement from './pages/PayrollManagement.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { employeeNav, adminNav } from './utils/nav.js';

const App = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />

    <Route
      path="/app/dashboard"
      element={
        <ProtectedRoute role="employee">
          <AppLayout navItems={employeeNav} title="Dashboard" subtitle="Employee Workspace">
            <EmployeeDashboard />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/app/timesheet"
      element={
        <ProtectedRoute role="employee">
          <AppLayout navItems={employeeNav} title="Timesheet" subtitle="Track and submit work logs">
            <TimesheetPage />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/app/leave"
      element={
        <ProtectedRoute role="employee">
          <AppLayout navItems={employeeNav} title="Leave & Comp Off" subtitle="Time away management">
            <LeavePage />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/app/holidays"
      element={
        <ProtectedRoute role="employee">
          <AppLayout navItems={employeeNav} title="Holidays" subtitle="Company calendar">
            <HolidaysPage />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/app/payroll"
      element={
        <ProtectedRoute role="employee">
          <AppLayout navItems={employeeNav} title="Payroll" subtitle="Salary history">
            <PayrollPage />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/app/templates"
      element={
        <ProtectedRoute role="employee">
          <AppLayout navItems={employeeNav} title="Templates" subtitle="HR resources">
            <TemplatesPage />
          </AppLayout>
        </ProtectedRoute>
      }
    />

    <Route
      path="/admin/dashboard"
      element={
        <ProtectedRoute role="admin">
          <AppLayout navItems={adminNav} title="Admin Dashboard" subtitle="People operations">
            <AdminDashboard />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/employees"
      element={
        <ProtectedRoute role="admin">
          <AppLayout navItems={adminNav} title="Employee Management" subtitle="Directory and profiles">
            <EmployeeManagement />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/attendance"
      element={
        <ProtectedRoute role="admin">
          <AppLayout navItems={adminNav} title="Attendance Monitoring" subtitle="Daily check-ins and hours">
            <AttendanceManagement />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/timesheets"
      element={
        <ProtectedRoute role="admin">
          <AppLayout navItems={adminNav} title="Timesheet Approvals" subtitle="Review submissions">
            <TimesheetApproval />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/leaves"
      element={
        <ProtectedRoute role="admin">
          <AppLayout navItems={adminNav} title="Leave Approvals" subtitle="Requests and decisions">
            <LeaveApproval />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/holidays"
      element={
        <ProtectedRoute role="admin">
          <AppLayout navItems={adminNav} title="Holiday Management" subtitle="Company holidays">
            <HolidayManagement />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/projects"
      element={
        <ProtectedRoute role="admin">
          <AppLayout navItems={adminNav} title="Project Management" subtitle="Project registry">
            <ProjectManagement />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/payroll"
      element={
        <ProtectedRoute role="admin">
          <AppLayout navItems={adminNav} title="Payroll Management" subtitle="Monthly processing">
            <PayrollManagement />
          </AppLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/templates"
      element={
        <ProtectedRoute role="admin">
          <AppLayout navItems={adminNav} title="Templates" subtitle="HR resources">
            <TemplatesPage />
          </AppLayout>
        </ProtectedRoute>
      }
    />

    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>
);

export default App;
