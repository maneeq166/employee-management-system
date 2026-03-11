import React from 'react';

const Table = ({ columns = [], data = [], renderRow, emptyMessage = 'No data available' }) => (
  <div className="bg-white border border-gray-200 rounded-xl shadow-sm max-w-full overflow-hidden">
    {data.length === 0 ? (
      <div className="py-12 text-center text-gray-500">
        <p className="text-sm">{emptyMessage}</p>
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="min-w-full w-max table-auto text-sm text-gray-700">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
            <tr>
              {columns.map((col) => (
                <th key={col} className="text-left font-medium px-6 py-3 whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item, idx) => (
              renderRow(item, idx)
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

export default Table;
