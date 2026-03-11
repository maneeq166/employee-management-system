import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import Table from '../components/Table.jsx';
import { formatDate } from '../utils/date.js';

const fallback = [
  { title: "New Year's Day", date: '2026-01-01' },
  { title: 'Republic Day', date: '2026-01-26' },
  { title: 'Good Friday', date: '2026-04-03' },
  { title: 'Tamil New Year', date: '2026-04-14' },
  { title: 'May Day', date: '2026-05-01' },
  { title: 'Independence Day', date: '2026-08-15' },
  { title: 'Gandhi Jayanti', date: '2026-10-02' },
  { title: 'Diwali', date: '2026-11-08' },
  { title: "Children's Day", date: '2026-11-14' },
  { title: 'Christmas', date: '2026-12-25' }
];

const HolidaysPage = () => {
  const [items, setItems] = useState(fallback);

  useEffect(() => {
    api.get('/holidays')
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) {
          setItems(data);
        }
      })
      .catch(() => setItems(fallback));
  }, []);

  return (
    <Table
      columns={['S.No', 'Date', 'Holiday Name']}
      data={items}
      renderRow={(item, index) => (
        <tr key={item._id || item.title} className="border-b border-gray-100 hover:bg-gray-50">
          <td className="px-6 py-4 text-sm">{index + 1}</td>
          <td className="px-6 py-4 text-sm">{formatDate(item.date)}</td>
          <td className="px-6 py-4 text-sm font-medium max-w-[220px] truncate">{item.title}</td>
        </tr>
      )}
    />
  );
};

export default HolidaysPage;
