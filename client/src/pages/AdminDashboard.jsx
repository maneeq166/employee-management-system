import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import Card from '../components/Card.jsx';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    pendingLeaves: 0,
    pendingTimesheets: 0,
    birthdaysToday: [],
    anniversariesToday: []
  });

  useEffect(() => {
    api
      .get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch(() =>
        setStats({ totalEmployees: 0, presentToday: 0, pendingLeaves: 0, pendingTimesheets: 0, birthdaysToday: [], anniversariesToday: [] })
      );
  }, []);

  const cards = [
    { label: 'Total Employees', value: stats.totalEmployees, to: '/admin/employees' },
    { label: 'Present Today', value: stats.presentToday, to: '/admin/attendance' },
    { label: 'Pending Leaves', value: stats.pendingLeaves, to: '/admin/leaves' },
    { label: 'Pending Timesheets', value: stats.pendingTimesheets, to: '/admin/timesheets' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((stat) => (
          <Link key={stat.label} to={stat.to} className="group">
            <Card className="flex flex-col justify-between group-hover:border-indigo-200 group-hover:shadow-md transition">
              <p className="text-xs uppercase tracking-wide text-gray-500">{stat.label}</p>
              <p className="text-3xl font-semibold mt-4 text-gray-900">{stat.value}</p>
              <p className="text-xs text-indigo-600 mt-4">View details</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-600">Employee Birthdays</p>
          <h3 className="text-lg font-semibold mt-2">Today</h3>
          {stats.birthdaysToday && stats.birthdaysToday.length > 0 ? (
            <div className="mt-4 space-y-3">
              {stats.birthdaysToday.map((emp, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-pink-50 rounded-lg">
                  <span className="font-medium text-gray-900">{emp.name}</span>
                  <span className="text-sm text-pink-600">Birthday</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-500">No birthdays today</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-600">Work Anniversaries</p>
          <h3 className="text-lg font-semibold mt-2">Today</h3>
          {stats.anniversariesToday && stats.anniversariesToday.length > 0 ? (
            <div className="mt-4 space-y-3">
              {stats.anniversariesToday.map((emp, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                  <span className="font-medium text-gray-900">{emp.name}</span>
                  <span className="text-sm text-amber-600">Work Anniversary</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-500">No work anniversaries today</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
