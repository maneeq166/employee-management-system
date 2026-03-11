import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import Table from '../components/Table.jsx';
import Badge from '../components/Badge.jsx';

const currency = (val) => {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(val || 0));
  } catch {
    return String(val || 0);
  }
};

const PayrollPage = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api.get('/payroll/me')
      .then(({ data }) => setItems(data))
      .catch(() => setItems([]));
  }, []);

  return (
    <Table
      columns={['Month', 'Base', 'Bonus', 'Tax', 'Deductions', 'Net Pay', 'Status']}
      data={items}
      renderRow={(item) => (
        <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50">
          <td className="px-6 py-4 font-medium text-sm max-w-[120px] truncate">{item.month}</td>
          <td className="px-6 py-4 text-sm text-right">{currency(item.base)}</td>
          <td className="px-6 py-4 text-sm text-right">{currency(item.bonus)}</td>
          <td className="px-6 py-4 text-sm text-right">{currency(item.tax)}</td>
          <td className="px-6 py-4 text-sm text-right">{currency(item.deductions)}</td>
          <td className="px-6 py-4 font-semibold text-sm text-right">{currency(item.netPay)}</td>
          <td className="px-6 py-4"><Badge status={item.status || 'paid'} /></td>
        </tr>
      )}
    />
  );
};

export default PayrollPage;
