import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import Table from '../components/Table.jsx';
import Badge from '../components/Badge.jsx';
import Card from '../components/Card.jsx';
import { formatMonth } from '../utils/date.js';

const PayrollManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    month: '',
    base: '',
    bonus: '',
    tax: '',
    deductions: ''
  });
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [generateAll, setGenerateAll] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      const [emp, payroll] = await Promise.all([
        api.get('/employees', { params: { page: 1, limit: 200 } }),
        api.get('/payroll/all')
      ]);
      setEmployees(emp.data.data || []);
      setItems(payroll.data);
    } catch {
      setEmployees([]);
      setItems([]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (!generateAll && selectedEmployees.length === 0) {
        setError('Select at least one employee or choose all employees.');
        return;
      }

      const payload = {
        month: form.month,
        ...(generateAll ? {} : { employeeIds: selectedEmployees }),
        ...(form.base ? { base: Number(form.base) } : {}),
        ...(form.bonus ? { bonus: Number(form.bonus) } : {}),
        ...(form.tax ? { tax: Number(form.tax) } : {}),
        ...(form.deductions ? { deductions: Number(form.deductions) } : {})
      };

      await api.post('/payroll/generate', payload);
      setForm({ month: '', base: '', bonus: '', tax: '', deductions: '' });
      setSelectedEmployees([]);
      setSuccess('Payroll generated successfully');
      loadData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to generate payroll');
    }
  };

  const currency = (val) => {
    try {
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(val || 0));
    } catch {
      return String(val || 0);
    }
  };

  const employeeOptions = useMemo(
    () => employees.map((emp) => ({ id: emp.userId || emp._id, name: emp.name })),
    [employees]
  );

  return (
    <div className="space-y-6">
      <Card>
        <h3 className="text-lg font-medium text-gray-800">Generate Payroll</h3>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        {success && <p className="mt-2 text-sm text-green-600">{success}</p>}
        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="scope"
                checked={generateAll}
                onChange={() => setGenerateAll(true)}
              />
              All employees
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="scope"
                checked={!generateAll}
                onChange={() => setGenerateAll(false)}
              />
              Selected employees
            </label>
          </div>

          {!generateAll && (
            <select
              multiple
              value={selectedEmployees}
              onChange={(e) =>
                setSelectedEmployees(Array.from(e.target.selectedOptions, (option) => option.value))
              }
              className="rounded-lg border border-gray-200 px-4 py-3 text-sm md:col-span-2 w-full max-w-full"
              size={Math.min(6, employeeOptions.length || 6)}
            >
              {employeeOptions.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </select>
          )}

          <input
            type="month"
            value={form.month}
            onChange={(e) => setForm({ ...form, month: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
            required
          />
          <input
            type="number"
            placeholder="Base (optional)"
            value={form.base}
            onChange={(e) => setForm({ ...form, base: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
          />
          <input
            type="number"
            placeholder="Bonus (optional)"
            value={form.bonus}
            onChange={(e) => setForm({ ...form, bonus: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
          />
          <input
            type="number"
            placeholder="Tax (optional)"
            value={form.tax}
            onChange={(e) => setForm({ ...form, tax: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
          />
          <input
            type="number"
            placeholder="Deductions (optional)"
            value={form.deductions}
            onChange={(e) => setForm({ ...form, deductions: e.target.value })}
            className="rounded-lg border border-gray-200 px-4 py-3 text-sm w-full max-w-full"
          />
          <button className="md:col-span-2 bg-indigo-600 text-white rounded-lg px-4 py-2 font-medium whitespace-nowrap">Generate Payroll</button>
        </form>
      </Card>

      <Table
        columns={['Employee', 'Month', 'Base', 'Bonus', 'Tax', 'Deductions', 'Net Pay', 'Status']}
        data={items}
        renderRow={(item) => (
          <tr key={item._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
            <td className="px-6 py-4 font-medium max-w-[180px] truncate">{item.employeeId?.name || item.employeeId}</td>
            <td className="px-6 py-4">{formatMonth(item.month)}</td>
            <td className="px-6 py-4 text-right">{currency(item.base)}</td>
            <td className="px-6 py-4 text-right">{currency(item.bonus)}</td>
            <td className="px-6 py-4 text-right">{currency(item.tax)}</td>
            <td className="px-6 py-4 text-right">{currency(item.deductions)}</td>
            <td className="px-6 py-4 text-right font-semibold">{currency(item.netPay)}</td>
            <td className="px-6 py-4"><Badge status={item.status || 'paid'} /></td>
          </tr>
        )}
      />
    </div>
  );
};

export default PayrollManagement;
