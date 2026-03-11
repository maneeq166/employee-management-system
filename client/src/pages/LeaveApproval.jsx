import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import Table from '../components/Table.jsx';
import Badge from '../components/Badge.jsx';
import Modal from '../components/Modal.jsx';
import { formatDate } from '../utils/date.js';

const LeaveApproval = () => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [reason, setReason] = useState('');

  const loadItems = async () => {
    try {
      const { data } = await api.get('/leave/all');
      setItems(data);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const sortedItems = useMemo(() => {
    const rank = { pending: 0, approved: 1, rejected: 2 };
    return [...items].sort((a, b) => {
      const diff = (rank[a.status] ?? 9) - (rank[b.status] ?? 9);
      if (diff !== 0) return diff;
      return new Date(b.fromDate) - new Date(a.fromDate);
    });
  }, [items]);

  const updateStatus = async () => {
    if (!confirm) return;
    setError('');
    setSuccess('');
    try {
      await api.put(`/leave/${confirm.id}/${confirm.action}`,
        confirm.action === 'reject' ? { reason: reason.trim() } : undefined
      );
      setSuccess(`Leave request ${confirm.action === 'approve' ? 'approved' : 'rejected'} successfully`);
      setConfirm(null);
      setReason('');
      loadItems();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update leave request');
    }
  };

  return (
    <div>
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
      {success && <p className="mb-4 text-sm text-green-600">{success}</p>}
      <Table
        columns={['Employee', 'Type', 'From', 'To', 'Reason', 'Status', 'Actions']}
        data={sortedItems}
        emptyMessage="No leave requests pending approval"
        renderRow={(item) => (
          <tr key={item._id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
            <td className="px-6 py-4 font-medium max-w-[160px] truncate">{item.employeeId?.name || item.employeeId}</td>
            <td className="px-6 py-4 capitalize">{item.type}</td>
            <td className="px-6 py-4">{formatDate(item.fromDate)}</td>
            <td className="px-6 py-4">{formatDate(item.toDate)}</td>
            <td className="px-6 py-4 text-gray-600 max-w-[200px] truncate">{item.reason || '-'}</td>
            <td className="px-6 py-4"><Badge status={item.status} /></td>
            <td className="px-6 py-4">
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setConfirm({ id: item._id, action: 'approve' })}
                  className="px-3 py-1.5 text-xs rounded-lg bg-green-100 text-green-700 hover:bg-green-200 whitespace-nowrap"
                >
                  Approve
                </button>
                <button
                  onClick={() => setConfirm({ id: item._id, action: 'reject' })}
                  className="px-3 py-1.5 text-xs rounded-lg bg-red-100 text-red-600 hover:bg-red-200 whitespace-nowrap"
                >
                  Reject
                </button>
              </div>
            </td>
          </tr>
        )}
      />

      <Modal
        open={!!confirm}
        onClose={() => {
          setConfirm(null);
          setReason('');
        }}
        title={confirm?.action === 'approve' ? 'Approve Leave' : 'Reject Leave'}
      >
        <p className="text-sm text-gray-600">
          {confirm?.action === 'approve'
            ? 'Approve this leave request?'
            : 'Reject this leave request?'}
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

export default LeaveApproval;
