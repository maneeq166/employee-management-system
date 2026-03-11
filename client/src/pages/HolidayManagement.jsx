import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import Table from '../components/Table.jsx';
import { formatDate } from '../utils/date.js';

const HolidayManagement = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', date: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadItems = async () => {
    try {
      const { data } = await api.get('/holidays');
      setItems(data);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/holidays', form);
      setForm({ title: '', date: '' });
      setSuccess('Holiday added successfully');
      loadItems();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to add holiday');
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setSuccess('');
    try {
      await api.delete(`/holidays/${id}`);
      setSuccess('Holiday deleted successfully');
      loadItems();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete holiday');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 max-w-full overflow-hidden">
        <h3 className="text-lg font-semibold">Add Holiday</h3>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        {success && <p className="mt-2 text-sm text-green-600">{success}</p>}
        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Holiday name"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm md:col-span-2 w-full max-w-full"
            required
          />
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
            required
          />
          <button className="md:col-span-3 bg-indigo-600 text-white rounded-lg py-3 text-sm font-medium hover:bg-indigo-700 whitespace-nowrap">Add Holiday</button>
        </form>
      </div>

      <Table
        columns={['S.No', 'Date', 'Holiday Name', 'Actions']}
        data={items}
        renderRow={(item, index) => (
          <tr key={item._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
            <td className="px-6 py-4">{index + 1}</td>
            <td className="px-6 py-4">{formatDate(item.date)}</td>
            <td className="px-6 py-4 font-medium max-w-[220px] truncate">{item.title}</td>
            <td className="px-6 py-4">
              <button
                onClick={() => handleDelete(item._id)}
                className="px-3 py-1.5 text-xs border border-red-100 text-red-600 rounded-lg hover:bg-red-50"
              >
                Delete
              </button>
            </td>
          </tr>
        )}
      />
    </div>
  );
};

export default HolidayManagement;
