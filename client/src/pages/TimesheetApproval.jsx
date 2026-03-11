import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import Table from '../components/Table.jsx';
import Badge from '../components/Badge.jsx';
import Modal from '../components/Modal.jsx';
import { formatDate } from '../utils/date.js';

const TimesheetApproval = () => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [reason, setReason] = useState('');
  const [menuOpen, setMenuOpen] = useState(null);

  const loadItems = async () => {
    try {
      const { data } = await api.get('/timesheet/all');
      setItems(data);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  useEffect(() => {
    const handleClick = (event) => {
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest('[data-timesheet-menu]')) {
        setMenuOpen(null);
      }
    };

    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(null);
      }
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const sortedItems = useMemo(() => {
    const rank = { pending: 0, approved: 1, rejected: 2 };
    return [...items].sort((a, b) => {
      const diff = (rank[a.status] ?? 9) - (rank[b.status] ?? 9);
      if (diff !== 0) return diff;
      return new Date(b.date) - new Date(a.date);
    });
  }, [items]);

  const pendingItems = useMemo(
    () => sortedItems.filter((item) => item.status === 'pending'),
    [sortedItems]
  );

  const resolvedItems = useMemo(
    () => sortedItems.filter((item) => item.status !== 'pending'),
    [sortedItems]
  );

  const updateStatus = async () => {
    if (!confirm) return;
    setError('');
    setSuccess('');
    try {
      await api.put(`/timesheet/${confirm.id}/${confirm.action}`,
        confirm.action === 'reject' ? { reason: reason.trim() } : undefined
      );
      setSuccess(`Timesheet ${confirm.action === 'approve' ? 'approved' : 'rejected'} successfully`);
      setConfirm(null);
      setReason('');
      loadItems();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update timesheet');
    }
  };

  return (
    <div>
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
      {success && <p className="mb-4 text-sm text-green-600">{success}</p>}
      <div className="space-y-8">
        <section className="space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Pending approvals</h3>
            <p className="text-xs text-gray-500">Needs action</p>
          </div>
          <Table
            columns={['Employee', 'Project', 'Module', 'Phase', 'Date', 'Hours', 'Comment', 'Actions']}
            data={pendingItems}
            emptyMessage="No timesheets pending approval"
            renderRow={(item) => (
              <tr key={item._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 group text-xs">
                <td className="px-4 py-2 font-medium max-w-[140px] truncate">{item.employeeId?.name || item.employeeId}</td>
                <td className="px-4 py-2 font-medium max-w-[160px] truncate">{item.project}</td>
                <td className="px-4 py-2 max-w-[140px] truncate">{item.module}</td>
                <td className="px-4 py-2 max-w-[120px] truncate">{item.phase}</td>
                <td className="px-4 py-2">{formatDate(item.date)}</td>
                <td className="px-4 py-2">{item.hours}</td>
                <td className="px-4 py-2 text-gray-600 max-w-[180px] truncate">{item.comment || '-'}</td>
                <td className="px-4 py-2">
                  <div className="flex gap-1.5 flex-wrap">
                    <button
                      onClick={() => setConfirm({ id: item._id, action: 'approve' })}
                      className="px-2.5 py-1 text-[11px] rounded-lg bg-green-100 text-green-700 hover:bg-green-200 whitespace-nowrap"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => setConfirm({ id: item._id, action: 'reject' })}
                      className="px-2.5 py-1 text-[11px] rounded-lg bg-red-100 text-red-600 hover:bg-red-200 whitespace-nowrap"
                    >
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            )}
          />
        </section>

        <section className="space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Approved & rejected</h3>
            <p className="text-xs text-gray-500">History</p>
          </div>
          <Table
            columns={['Employee', 'Project', 'Module', 'Phase', 'Date', 'Hours', 'Comment', 'Status', 'Actions']}
            data={resolvedItems}
            emptyMessage="No approved or rejected timesheets"
            renderRow={(item) => (
              <tr key={item._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 group text-xs">
                <td className="px-4 py-2 font-medium max-w-[140px] truncate">{item.employeeId?.name || item.employeeId}</td>
                <td className="px-4 py-2 font-medium max-w-[160px] truncate">{item.project}</td>
                <td className="px-4 py-2 max-w-[140px] truncate">{item.module}</td>
                <td className="px-4 py-2 max-w-[120px] truncate">{item.phase}</td>
                <td className="px-4 py-2">{formatDate(item.date)}</td>
                <td className="px-4 py-2">{item.hours}</td>
                <td className="px-4 py-2 text-gray-600 max-w-[180px] truncate">{item.comment || '-'}</td>
                <td className="px-4 py-2"><Badge status={item.status} /></td>
                <td className="px-4 py-2">
                  <div className="relative inline-flex" data-timesheet-menu>
                    <button
                      type="button"
                      aria-label="Open actions"
                      aria-expanded={menuOpen === item._id}
                      onClick={() => setMenuOpen(menuOpen === item._id ? null : item._id)}
                      className="h-7 w-7 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs"
                    >
                      ...
                    </button>
                    {menuOpen === item._id && (
                      <div className="absolute right-0 mt-2 w-32 rounded-lg border border-gray-200 bg-white shadow-lg z-10">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(null);
                            setConfirm({ id: item._id, action: 'approve' });
                          }}
                          className="w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(null);
                            setConfirm({ id: item._id, action: 'reject' });
                          }}
                          className="w-full px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            )}
          />
        </section>
      </div>

      <Modal
        open={!!confirm}
        onClose={() => {
          setConfirm(null);
          setReason('');
        }}
        title={confirm?.action === 'approve' ? 'Approve Timesheet' : 'Reject Timesheet'}
      >
        <p className="text-sm text-gray-600">
          {confirm?.action === 'approve'
            ? 'Approve this timesheet submission?'
            : 'Reject this timesheet submission?'}
        </p>
        {confirm?.action === 'reject' && (
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Optional rejection reason"
            className="mt-4 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm resize-none"
            rows={3}
          />
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              setConfirm(null);
              setReason('');
            }}
            className="px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={updateStatus}
            className={`px-4 py-2 rounded-lg text-white ${
              confirm?.action === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            Confirm
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default TimesheetApproval;
