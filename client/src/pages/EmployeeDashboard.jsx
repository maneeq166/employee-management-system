import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatTime } from '../utils/date.js';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState({
    last30CalendarDays: 30,
    workingDays: 0,
    presentDays: 0,
    leaveDays: 0,
    absentDays: 0,
    attendanceRate: 0,
    currentMonth: 0
  });
  const [weeklyHours, setWeeklyHours] = useState({ dailyHours: [], totalHours: 0 });
  const [utilization, setUtilization] = useState({ expectedHours: 0, actualHours: 0, utilization: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadAttendance = async () => {
    try {
      const { data } = await api.get('/attendance/me');
      setAttendance(data);
    } catch {
      setAttendance([]);
    }
  };

  const loadSummary = async () => {
    try {
      const { data } = await api.get('/attendance/summary');
      setSummary(data);
    } catch {
      setSummary({
        last30CalendarDays: 30,
        workingDays: 0,
        presentDays: 0,
        leaveDays: 0,
        absentDays: 0,
        attendanceRate: 0,
        currentMonth: 0
      });
    }
  };

  const loadWeeklyHours = async () => {
    try {
      const { data } = await api.get('/attendance/weekly-hours');
      setWeeklyHours(data);
    } catch {
      setWeeklyHours({ dailyHours: [], totalHours: 0 });
    }
  };

  const loadUtilization = async () => {
    try {
      const { data } = await api.get('/attendance/utilization');
      setUtilization(data);
    } catch {
      setUtilization({ expectedHours: 0, actualHours: 0, utilization: 0 });
    }
  };

  useEffect(() => {
    loadAttendance();
    loadSummary();
    loadWeeklyHours();
    loadUtilization();
  }, []);

  const handleCheckIn = async () => {
    setLoading(true);
    setError('');
    try {
      await api.post('/attendance/checkin');
      await loadAttendance();
    } catch (err) {
      setError(err?.response?.data?.message || 'Check-in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    setError('');
    try {
      await api.post('/attendance/checkout');
      await loadAttendance();
    } catch (err) {
      setError(err?.response?.data?.message || 'Check-out failed');
    } finally {
      setLoading(false);
    }
  };

  const todayRecord = useMemo(() => {
    const today = new Date();
    return attendance.find((item) => new Date(item.date).toDateString() === today.toDateString());
  }, [attendance]);

  const calendarDays = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1));
  }, []);

  const attendanceMap = useMemo(() => {
    const map = new Map();
    attendance.forEach((item) => {
      map.set(new Date(item.date).toDateString(), item.totalHours || 0);
    });
    return map;
  }, [attendance]);

  const dayStatus = (date) => {
    const hours = attendanceMap.get(date.toDateString());
    if (!hours) return 'bg-gray-200 text-gray-600';
    if (hours >= 8) return 'bg-indigo-100 text-indigo-700';
    return 'bg-yellow-100 text-yellow-700';
  };

  return (
    <div className="space-y-6 max-w-full overflow-hidden">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 max-w-full overflow-hidden">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gray-600">Welcome back</p>
          <h2 className="text-2xl font-semibold mt-2">Good morning, {user?.name || 'Employee'}.</h2>
          <p className="text-sm text-gray-600 mt-3">Track your hours and keep your work log aligned.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
          {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleCheckIn}
              className="px-5 py-3 rounded-xl bg-gray-900 text-white text-sm font-semibold shadow-sm whitespace-nowrap"
              disabled={loading}
            >
              Check In
            </button>
            <button
              type="button"
              onClick={handleCheckOut}
              className="px-5 py-3 rounded-xl border border-gray-200 bg-white text-sm font-semibold whitespace-nowrap"
              disabled={loading}
            >
              Check Out
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 max-w-full overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gray-600">Attendance Tracker</p>
              <h3 className="text-lg font-semibold mt-2">Today</h3>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-600">Check in</p>
              <p className="font-semibold text-gray-900">{formatTime(todayRecord?.checkIn)}</p>
              <p className="text-xs text-gray-600 mt-2">Check out</p>
              <p className="font-semibold text-gray-900">{formatTime(todayRecord?.checkOut)}</p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-gray-100 p-4 max-w-full overflow-hidden">
              <p className="text-xs text-gray-600">Hours Logged</p>
              <p className="text-xl font-semibold mt-2">{todayRecord?.totalHours || 0}</p>
            </div>
            <div className="rounded-xl bg-gray-100 p-4 max-w-full overflow-hidden">
              <p className="text-xs text-gray-600">Status</p>
              <p className="text-xl font-semibold mt-2">{todayRecord ? 'In Progress' : 'Not Started'}</p>
            </div>
            <div className="rounded-xl bg-gray-100 p-4 max-w-full overflow-hidden">
              <p className="text-xs text-gray-600">Target</p>
              <p className="text-xl font-semibold mt-2">8 hrs</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 max-w-full overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gray-600">Legend</p>
              <h3 className="text-lg font-semibold mt-2">Monthly Hours</h3>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-indigo-100 border border-indigo-500/30" /> Full hours</div>
              <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-yellow-100 border border-yellow-500/30" /> Under hours</div>
              <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-gray-200 border border-gray-300" /> Leave / empty</div>
            </div>
          </div>
          <div className="mt-6 overflow-x-auto">
            <div className="grid grid-cols-7 gap-2 text-xs min-w-[560px]">
              {calendarDays.map((day) => (
                <div key={day.toISOString()} className={`rounded-xl p-3 ${dayStatus(day)}`}>
                  <p className="font-semibold">{day.getDate()}</p>
                  <p className="text-[11px] mt-2">{attendanceMap.get(day.toDateString()) || 0}h</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 max-w-full overflow-hidden">
        <p className="text-xs uppercase tracking-[0.2em] text-gray-600">Attendance Summary</p>
        <h3 className="text-lg font-semibold mt-2">Previous 7 days attendance report</h3>
        <div className="mt-6 grid grid-cols-7 gap-2">
          {weeklyHours.dailyHours.map((day) => (
            <div key={day.date} className="rounded-xl bg-gray-100 p-3 text-center">
              <p className="text-xs text-gray-600">{day.day}</p>
              <p className="text-lg font-semibold mt-1">{day.hours}h</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-600">Total this week</p>
          <p className="text-xl font-semibold">{weeklyHours.totalHours} hrs</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 max-w-full overflow-hidden">
        <p className="text-xs uppercase tracking-[0.2em] text-gray-600">Employee Utilization</p>
        <h3 className="text-lg font-semibold mt-2">This month's overview</h3>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-gray-100 p-4 max-w-full overflow-hidden">
            <p className="text-xs text-gray-600">Expected Hours</p>
            <p className="text-xl font-semibold mt-2">{utilization.expectedHours} hrs</p>
          </div>
          <div className="rounded-xl bg-gray-100 p-4 max-w-full overflow-hidden">
            <p className="text-xs text-gray-600">Worked Hours</p>
            <p className="text-xl font-semibold mt-2">{utilization.actualHours} hrs</p>
          </div>
          <div className="rounded-xl bg-gray-100 p-4 max-w-full overflow-hidden">
            <p className="text-xs text-gray-600">Utilization</p>
            <p className="text-xl font-semibold mt-2">{utilization.utilization}%</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 max-w-full overflow-hidden">
        <p className="text-xs uppercase tracking-[0.2em] text-gray-600">Attendance Summary</p>
        <h3 className="text-lg font-semibold mt-2">Attendance in last 30 days (working days)</h3>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-gray-100 p-4 max-w-full overflow-hidden">
            <p className="text-xs text-gray-600">Working Days</p>
            <p className="text-xl font-semibold mt-2">
              {summary.workingDays} / {summary.last30CalendarDays}
            </p>
          </div>
          <div className="rounded-xl bg-gray-100 p-4 max-w-full overflow-hidden">
            <p className="text-xs text-gray-600">Present Days (incl. half days)</p>
            <p className="text-xl font-semibold mt-2">{summary.presentDays} days</p>
          </div>
          <div className="rounded-xl bg-gray-100 p-4 max-w-full overflow-hidden">
            <p className="text-xs text-gray-600">Leave / Absent</p>
            <p className="text-xl font-semibold mt-2">
              {summary.leaveDays} leave / {summary.absentDays} absent
            </p>
          </div>
        </div>
        <div className="mt-4 text-sm text-gray-600">
          <span className="font-semibold">Attendance rate:</span> {summary.attendanceRate}%
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
