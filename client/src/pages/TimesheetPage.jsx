import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import Table from '../components/Table.jsx';
import Badge from '../components/Badge.jsx';
import { formatDate } from '../utils/date.js';
import Card from '../components/Card.jsx';

const TimesheetPage = () => {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ project: '', module: '', phase: '', date: '', hours: '', comment: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadTimesheets = async () => {
    try {
      const { data } = await api.get('/timesheet/me');
      setItems(data);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    loadTimesheets();
  }, []);

  const filtered = useMemo(() => {
    if (!query) return items;
    return items.filter((item) =>
      [item.project, item.module, item.phase, item.comment].some((field) =>
        String(field || '').toLowerCase().includes(query.toLowerCase())
      )
    );
  }, [items, query]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/timesheet', {
        ...form,
        hours: Number(form.hours)
      });
      setForm({ project: '', module: '', phase: '', date: '', hours: '', comment: '' });
      setSuccess('Timesheet submitted successfully');
      loadTimesheets();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to submit timesheet');
    }
  };

  return (
    <div className="space-y-6">
      <Card className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 flex-wrap">
        <input
          type="text"
          placeholder="Search by project, module, phase"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full lg:w-1/2 rounded-lg border border-gray-200 px-4 py-3 text-sm max-w-full"
        />
        <div className="text-sm text-gray-600 whitespace-nowrap">{filtered.length} entries</div>
      </Card>

      <Card>
        <h3 className="text-lg font-medium text-gray-800">Submit Timesheet</h3>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        {success && <p className="mt-2 text-sm text-green-600">{success}</p>}
        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {['project', 'module', 'phase', 'date', 'hours'].map((field) => (
            <input
              key={field}
              type={field === 'date' ? 'date' : field === 'hours' ? 'number' : 'text'}
              placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
              value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
              required
            />
          ))}
          <input
            type="text"
            placeholder="Comment"
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm md:col-span-2 w-full max-w-full"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 text-white px-4 py-2 font-medium whitespace-nowrap"
          >
            Submit
          </button>
        </form>
      </Card>

      <Table
        columns={['Project', 'Module', 'Phase', 'Date', 'Hours', 'Comment', 'Status']}
        data={filtered}
        renderRow={(item) => (
          <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50">
            <td className="px-6 py-4 font-medium text-sm text-gray-700 max-w-[180px] truncate">{item.project}</td>
            <td className="px-6 py-4 text-sm text-gray-700 max-w-[160px] truncate">{item.module}</td>
            <td className="px-6 py-4 text-sm text-gray-700 max-w-[140px] truncate">{item.phase}</td>
            <td className="px-6 py-4 text-sm text-gray-700">{formatDate(item.date)}</td>
            <td className="px-6 py-4 text-sm text-gray-700">{item.hours}</td>
            <td className="px-6 py-4 text-sm text-gray-700 max-w-[200px] truncate">{item.comment || '-'}</td>
            <td className="px-6 py-4"><Badge status={item.status} /></td>
          </tr>
        )}
      />
    </div>
  );
};

export default TimesheetPage;
