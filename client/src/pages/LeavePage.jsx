import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import Table from '../components/Table.jsx';
import Badge from '../components/Badge.jsx';
import { formatDate } from '../utils/date.js';
import Card from '../components/Card.jsx';

const LeavePage = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ fromDate: '', toDate: '', type: 'casual', reason: '' });
  const [compOff, setCompOff] = useState({ fromDate: '', toDate: '', reason: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadLeaves = async () => {
    try {
      const { data } = await api.get('/leave/me');
      setItems(data);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/leave', form);
      setForm({ fromDate: '', toDate: '', type: 'casual', reason: '' });
      setSuccess('Leave request submitted successfully');
      loadLeaves();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to submit leave request');
    }
  };

  const handleCompOff = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/leave', { ...compOff, type: 'compoff' });
      setCompOff({ fromDate: '', toDate: '', reason: '' });
      setSuccess('Comp off request submitted successfully');
      loadLeaves();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to submit comp off request');
    }
  };

  const balances = [
    { label: 'Casual Leave', value: 6 },
    { label: 'Sick Leave', value: 8 },
    { label: 'Paid Leave', value: 10 },
    { label: 'Comp Off', value: 2 }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {balances.map((item) => (
          <Card key={item.label} className="text-center">
            <p className="text-xs uppercase tracking-wide text-gray-500">{item.label}</p>
            <p className="text-2xl font-semibold mt-3 text-gray-900">{item.value} days</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-medium text-gray-800">Leave Request</h3>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          {success && <p className="mt-2 text-sm text-green-600">{success}</p>}
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="date"
                value={form.fromDate}
                onChange={(e) => setForm({ ...form, fromDate: e.target.value })}
                className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
                required
              />
              <input
                type="date"
                value={form.toDate}
                onChange={(e) => setForm({ ...form, toDate: e.target.value })}
                className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
                required
              />
            </div>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
            >
              <option value="casual">Casual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="paid">Paid Leave</option>
            </select>
            <textarea
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              rows="3"
              placeholder="Reason"
              className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full resize-none"
            />
            <button className="w-full bg-indigo-600 text-white rounded-lg py-2 font-medium whitespace-nowrap">Submit Request</button>
          </form>
        </Card>

        <Card>
          <h3 className="text-lg font-medium text-gray-800">Comp Off Request</h3>
          <form onSubmit={handleCompOff} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="date"
                value={compOff.fromDate}
                onChange={(e) => setCompOff({ ...compOff, fromDate: e.target.value })}
                className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
                required
              />
              <input
                type="date"
                value={compOff.toDate}
                onChange={(e) => setCompOff({ ...compOff, toDate: e.target.value })}
                className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
                required
              />
            </div>
            <textarea
              value={compOff.reason}
              onChange={(e) => setCompOff({ ...compOff, reason: e.target.value })}
              rows="3"
              placeholder="Reason"
              className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full resize-none"
            />
            <button className="w-full border border-gray-300 text-gray-700 rounded-lg py-2 font-medium whitespace-nowrap">Submit Comp Off</button>
          </form>
        </Card>
      </div>

      <Table
        columns={["Type", "From", "To", "Reason", "Status"]}
        data={items}
        renderRow={(item) => (
          <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50">
            <td className="px-6 py-4 font-medium text-sm capitalize">{item.type}</td>
            <td className="px-6 py-4 text-sm">{formatDate(item.fromDate)}</td>
            <td className="px-6 py-4 text-sm">{formatDate(item.toDate)}</td>
            <td className="px-6 py-4 text-sm text-gray-700 max-w-[200px] truncate">{item.reason || '-'}</td>
            <td className="px-6 py-4"><Badge status={item.status} /></td>
          </tr>
        )}
      />
    </div>
  );
};

export default LeavePage;
