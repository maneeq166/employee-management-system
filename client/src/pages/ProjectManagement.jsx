import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import Table from '../components/Table.jsx';

const ProjectManagement = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ projectName: '', moduleName: '', phase: '', comment: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadItems = async () => {
    try {
      const { data } = await api.get('/projects');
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
      await api.post('/projects', form);
      setForm({ projectName: '', moduleName: '', phase: '', comment: '' });
      setSuccess('Project added successfully');
      loadItems();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to add project');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 max-w-full overflow-hidden">
        <h3 className="text-lg font-semibold">Add Project</h3>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        {success && <p className="mt-2 text-sm text-green-600">{success}</p>}
        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {['projectName', 'moduleName', 'phase'].map((field) => (
            <input
              key={field}
              type="text"
              placeholder={field.replace('Name', ' Name')}
              value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
              required
            />
          ))}
          <textarea
            placeholder="Comment"
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm md:col-span-2 w-full max-w-full resize-none"
          />
          <button className="md:col-span-2 bg-indigo-600 text-white rounded-lg py-3 text-sm font-medium hover:bg-indigo-700 whitespace-nowrap">Save Project</button>
        </form>
      </div>

      <Table
        columns={['Project Name', 'Module Name', 'Phase', 'Comment']}
        data={items}
        renderRow={(item) => (
          <tr key={item._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
            <td className="px-6 py-4 font-medium max-w-[200px] truncate">{item.projectName}</td>
            <td className="px-6 py-4 max-w-[180px] truncate">{item.moduleName}</td>
            <td className="px-6 py-4 max-w-[140px] truncate">{item.phase}</td>
            <td className="px-6 py-4 text-gray-600 max-w-[220px] truncate">{item.comment || '-'}</td>
          </tr>
        )}
      />
    </div>
  );
};

export default ProjectManagement;
