import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import Table from '../components/Table.jsx';
import Badge from '../components/Badge.jsx';
import { formatDate, formatTime } from '../utils/date.js';

const AttendanceManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [items, setItems] = useState([]);
  const [employeeId, setEmployeeId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total, limit]);

  const loadEmployees = async () => {
    try {
      const { data } = await api.get('/employees', { params: { page: 1, limit: 100 } });
      setEmployees(data.data || []);
    } catch {
      setEmployees([]);
    }
  };

  const loadAttendance = async () => {
    try {
      const { data } = await api.get('/attendance', {
        params: {
          employeeId: employeeId || undefined,
          from: from || undefined,
          to: to || undefined,
          page,
          limit
        }
      });
      setItems(data.data || []);
      setTotal(data.total || 0);
    } catch {
      setItems([]);
      setTotal(0);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    loadAttendance();
  }, [employeeId, from, to, page]);

  const formatHours = (value) => {
    if (value === null || value === undefined) return '--';
    return Number(value).toFixed(2);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-xl p-4 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-full overflow-hidden">
        <select
          value={employeeId}
          onChange={(e) => {
            setPage(1);
            setEmployeeId(e.target.value);
          }}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm w-full max-w-full"
        >
          <option value="">All Employees</option>
          {employees.map((emp) => (
            <option key={emp._id} value={emp.userId || emp._id}>
              {emp.name}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={from}
          onChange={(e) => {
            setPage(1);
            setFrom(e.target.value);
          }}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm w-full max-w-full"
        />
        <input
          type="date"
          value={to}
          onChange={(e) => {
            setPage(1);
            setTo(e.target.value);
          }}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm w-full max-w-full"
        />
        <button
          type="button"
          onClick={() => {
            setEmployeeId('');
            setFrom('');
            setTo('');
            setPage(1);
          }}
          className="rounded-lg border border-gray-200 text-sm px-3 py-2 hover:bg-gray-50 whitespace-nowrap"
        >
          Reset Filters
        </button>
      </div>

      <Table
        columns={['Employee', 'Date', 'Check In', 'Check Out', 'Total Hours', 'Status']}
        data={items}
        emptyMessage="No attendance records"
        renderRow={(item) => (
          <tr key={item._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
            <td className="px-6 py-4 font-medium max-w-[180px] truncate">{item.employeeId?.name || item.employeeId}</td>
            <td className="px-6 py-4">{formatDate(item.date)}</td>
            <td className="px-6 py-4">{formatTime(item.checkIn)}</td>
            <td className="px-6 py-4">{formatTime(item.checkOut)}</td>
            <td className="px-6 py-4">{formatHours(item.totalHours)}</td>
            <td className="px-6 py-4">
              {item.checkOut ? <Badge status="approved" /> : <Badge status="pending" />}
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
    </div>
  );
};

export default AttendanceManagement;
