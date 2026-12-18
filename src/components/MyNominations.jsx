import { useEffect, useState } from 'react';
import { getMyNominationsAPI } from '../services/allApi';

const STATUS_STYLE = {
  Pending: 'border-yellow-200 bg-yellow-50 text-yellow-800',
  Accepted: 'border-green-200 bg-green-50 text-green-800',
  Rejected: 'border-red-200 bg-red-50 text-red-800',
};

function MyNominations({ token }) {
  const [nominations, setNominations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadNominations = async () => {
    setLoading(true);
    const res = await getMyNominationsAPI({ status: statusFilter, limit: 20 }, token);
    if (res.ok) {
      setNominations(res.data.nominations || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadNominations();
  }, [statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">My Nominations</h2>
          <p className="text-sm text-gray-500">Track your submitted OCAI Awards 2026 nominations.</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading nominations...
        </div>
      ) : nominations.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          You have not submitted any nominations yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3">Nomination ID</th>
                <th className="px-4 py-3">Award Title</th>
                <th className="px-4 py-3">Nominee</th>
                <th className="px-4 py-3">Submitted On</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Admin Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {nominations.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-gray-900">
                    {item.nominationId}
                  </td>
                  <td className="px-4 py-3 text-gray-900">{item.awardId?.title || 'N/A'}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{item.nomineeName}</div>
                    <div className="text-xs text-gray-500">
                      {item.nominationType} • Age {item.ageGroup} • {item.email}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${
                        STATUS_STYLE[item.status] || 'border-gray-200 bg-gray-100 text-gray-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {item.adminRemarks || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default MyNominations;
