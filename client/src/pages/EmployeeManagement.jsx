import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import Table from '../components/Table.jsx';
import Modal from '../components/Modal.jsx';
import Icon from '../components/Icon.jsx';
import Badge from '../components/Badge.jsx';
import { formatDate, formatTime, formatMonth } from '../utils/date.js';

const emptyForm = {
  name: '',
  email: '',
  password: '',
  role: 'employee',
  department: '',
  dateOfBirth: '',
  dateOfJoining: ''
};

const tabs = ['Attendance', 'Timesheets', 'Leaves', 'Payroll'];

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(8);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [viewOpen, setViewOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('Attendance');
  const [deleting, setDeleting] = useState(null);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total, limit]);

  const loadEmployees = async () => {
    try {
      const { data } = await api.get('/employees', {
        params: { q: query || undefined, page, limit }
      });
      setEmployees(data.data || []);
      setTotal(data.total || 0);
    } catch {
      setEmployees([]);
      setTotal(0);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, [page, query]);

  const openModal = (employee) => {
    setEditing(employee || null);
    setForm(
      employee
        ? {
            name: employee.name,
            email: employee.email,
            password: '',
            role: employee.role,
            department: employee.department || '',
            dateOfBirth: employee.dateOfBirth ? employee.dateOfBirth.slice(0, 10) : '',
            dateOfJoining: employee.dateOfJoining ? employee.dateOfJoining.slice(0, 10) : ''
          }
        : emptyForm
    );
    setOpen(true);
    setError('');
    setSuccess('');
  };

  const closeModal = () => {
    setOpen(false);
    setEditing(null);
    setError('');
    setSuccess('');
  };

  const openProfile = async (employee) => {
    setError('');
    setProfile(null);
    setActiveTab('Attendance');
    setViewOpen(true);
    try {
      const { data } = await api.get(`/employees/${employee._id}/profile`);
      setProfile(data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load employee profile');
    }
  };

  const closeProfile = () => {
    setViewOpen(false);
    setProfile(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editing) {
        await api.put(`/employees/${editing._id}`, form);
        setSuccess('Employee updated successfully');
      } else {
        await api.post('/employees', form);
        setSuccess('Employee added successfully');
      }
      closeModal();
      loadEmployees();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save employee');
    }
  };

  const confirmDelete = (employee) => {
    setDeleting(employee);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/employees/${deleting._id}`);
      setSuccess('Employee deleted successfully');
      setDeleting(null);
      loadEmployees();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete employee');
    }
  };

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(search.trim());
  };

  const formatHours = (value) => {
    if (value === null || value === undefined) return '--';
    return Number(value).toFixed(2);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between max-w-full">
        <div>
          <p className="text-sm text-gray-600">Manage the employee directory, roles, and profiles.</p>
        </div>
        <div className="flex flex-col md:flex-row gap-3 flex-wrap">
          <form onSubmit={submitSearch} className="flex items-center gap-2">
            <div className="relative">
              <Icon name="search" className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search employees"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-3 py-2.5 rounded-lg border border-gray-200 text-sm w-full max-w-full"
              />
            </div>
            <button className="px-4 py-2.5 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 whitespace-nowrap">Search</button>
          </form>
          <button
            onClick={() => openModal(null)}
            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
          >
            <Icon name="plus" className="h-4 w-4" />
            Add Employee
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-600">{success}</p>}

      <Table
        columns={['Name', 'Email', 'Role', 'Department', 'DOB', 'DOJ', 'Actions']}
        data={employees}
        renderRow={(employee) => (
          <tr key={employee._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
            <td className="px-6 py-4 font-medium max-w-[180px] truncate">{employee.name}</td>
            <td className="px-6 py-4 max-w-[220px] truncate">{employee.email}</td>
            <td className="px-6 py-4 capitalize">{employee.role}</td>
            <td className="px-6 py-4 max-w-[160px] truncate">{employee.department || '-'}</td>
            <td className="px-6 py-4">{formatDate(employee.dateOfBirth)}</td>
            <td className="px-6 py-4">{formatDate(employee.dateOfJoining)}</td>
            <td className="px-6 py-4">
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => openProfile(employee)}
                  className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  View
                </button>
                <button
                  onClick={() => openModal(employee)}
                  className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  Edit
                </button>
                <button
                  onClick={() => confirmDelete(employee)}
                  className="px-3 py-1.5 text-xs border border-red-100 text-red-600 rounded-lg hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        )}
      />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-sm text-gray-600 gap-2">
        <p>
          Showing page {page} of {totalPages}
        </p>
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            className="px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
            disabled={page === 1}
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            className="px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      </div>

      <Modal open={open} onClose={closeModal} title={editing ? 'Edit Employee' : 'Add Employee'}>
        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
        {success && <p className="mb-4 text-sm text-green-600">{success}</p>}
        <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
            required
          />
          {!editing && (
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
              required
            />
          )}
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
          >
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>
          <input
            type="text"
            placeholder="Department"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
          />
          <input
            type="date"
            value={form.dateOfBirth}
            onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
          />
          <input
            type="date"
            value={form.dateOfJoining}
            onChange={(e) => setForm({ ...form, dateOfJoining: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
          />
          <div className="md:col-span-2 flex justify-end gap-3 mt-2">
            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-medium">
              {editing ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={viewOpen} onClose={closeProfile} title="Employee Profile">
        {!profile ? (
          <p className="text-sm text-gray-500">Loading profile...</p>
        ) : (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs uppercase text-gray-500">Name</p>
                <p className="font-medium">{profile.employee.name}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-gray-500">Email</p>
                <p className="font-medium">{profile.employee.email}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-gray-500">Role</p>
                <p className="font-medium capitalize">{profile.employee.role}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-gray-500">Department</p>
                <p className="font-medium">{profile.employee.department || '-'}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-gray-500">Date of Birth</p>
                <p className="font-medium">{formatDate(profile.employee.dateOfBirth)}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-gray-500">Date of Joining</p>
                <p className="font-medium">{formatDate(profile.employee.dateOfJoining)}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-gray-100 p-4">
                <p className="text-xs text-gray-600">Last 30 Days</p>
                <p className="text-xl font-semibold mt-2">{profile.attendanceSummary?.last30Days ?? 0} days</p>
              </div>
              <div className="rounded-xl bg-gray-100 p-4">
                <p className="text-xs text-gray-600">This Month</p>
                <p className="text-xl font-semibold mt-2">{profile.attendanceSummary?.currentMonth ?? 0} days</p>
              </div>
              <div className="rounded-xl bg-gray-100 p-4">
                <p className="text-xs text-gray-600">Attendance Rate</p>
                <p className="text-xl font-semibold mt-2">{profile.attendanceSummary?.attendanceRate ?? 0}%</p>
              </div>
            </div>

            {profile.attendanceSummary?.monthlyStats?.length ? (
              <Table
                columns={['Month', 'Present', 'Half Day', 'Leave', 'Absent', 'Attendance %']}
                data={profile.attendanceSummary.monthlyStats}
                emptyMessage="No monthly stats"
                renderRow={(item) => (
                  <tr key={item.month} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium">{item.month}</td>
                    <td className="px-6 py-4">{item.present}</td>
                    <td className="px-6 py-4">{item.halfDay}</td>
                    <td className="px-6 py-4">{item.leave}</td>
                    <td className="px-6 py-4">{item.absent}</td>
                    <td className="px-6 py-4">{item.attendanceRate}%</td>
                  </tr>
                )}
              />
            ) : null}

            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-full text-sm border ${
                    activeTab === tab ? 'border-indigo-600 text-indigo-600 bg-indigo-50' : 'border-gray-200 text-gray-600'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === 'Attendance' && (
              <div className="overflow-x-auto max-h-[70vh] overflow-y-auto">
                <Table
                  columns={['Date', 'Check In', 'Check Out', 'Total Hours', 'Status']}
                  data={profile.attendance}
                  emptyMessage="No attendance records"
                  renderRow={(item) => (
                    <tr key={item._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                      <td className="px-6 py-4">{formatDate(item.date)}</td>
                      <td className="px-6 py-4">{formatTime(item.checkIn)}</td>
                      <td className="px-6 py-4">{formatTime(item.checkOut)}</td>
                      <td className="px-6 py-4">{formatHours(item.totalHours)}</td>
                      <td className="px-6 py-4">
                        <Badge status={item.status || 'present'} />
                      </td>
                    </tr>
                  )}
                />
              </div>
            )}

            {activeTab === 'Timesheets' && (
              <Table
                columns={['Project', 'Date', 'Hours', 'Status']}
                data={profile.timesheets}
                emptyMessage="No timesheets found"
                renderRow={(item) => (
                  <tr key={item._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium max-w-[200px] truncate">{item.project}</td>
                    <td className="px-6 py-4">{formatDate(item.date)}</td>
                    <td className="px-6 py-4">{item.hours}</td>
                    <td className="px-6 py-4"><Badge status={item.status} /></td>
                  </tr>
                )}
              />
            )}

            {activeTab === 'Leaves' && (
              <Table
                columns={['Type', 'From', 'To', 'Status']}
                data={profile.leaves}
                emptyMessage="No leave records"
                renderRow={(item) => (
                  <tr key={item._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                    <td className="px-6 py-4 capitalize max-w-[120px] truncate">{item.type}</td>
                    <td className="px-6 py-4">{formatDate(item.fromDate)}</td>
                    <td className="px-6 py-4">{formatDate(item.toDate)}</td>
                    <td className="px-6 py-4"><Badge status={item.status} /></td>
                  </tr>
                )}
              />
            )}

            {activeTab === 'Payroll' && (
              <Table
                columns={['Month', 'Base', 'Bonus', 'Net Pay', 'Status']}
                data={profile.payroll}
                emptyMessage="No payroll history"
                renderRow={(item) => (
                  <tr key={item._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                    <td className="px-6 py-4">{formatMonth(item.month)}</td>
                    <td className="px-6 py-4">{item.base}</td>
                    <td className="px-6 py-4">{item.bonus}</td>
                    <td className="px-6 py-4 font-medium">{item.netPay}</td>
                    <td className="px-6 py-4"><Badge status={item.status || 'paid'} /></td>
                  </tr>
                )}
              />
            )}
          </div>
        )}
      </Modal>

      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete Employee">
        <p className="text-sm text-gray-600">Are you sure you want to delete {deleting?.name}? This action cannot be undone.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setDeleting(null)}
            className="px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
          >
            Confirm Delete
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default EmployeeManagement;
