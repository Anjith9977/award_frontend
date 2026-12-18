import { useEffect, useState } from 'react';
import {
  createAwardAPI,
  getAdminAwardsAPI,
  getAdminDashboardAPI,
  getAdminNominationsAPI,
  getAdminUserDetailAPI,
  getAdminUsersAPI,
  updateAwardAPI,
  updateNominationStatusAPI,
} from '../services/allApi';

const STATUS_STYLE = {
  Pending: 'border-yellow-200 bg-yellow-50 text-yellow-800',
  Accepted: 'border-green-200 bg-green-50 text-green-800',
  Rejected: 'border-red-200 bg-red-50 text-red-800',
};

function AdminDashboard({ token, activeTab }) {
  // Dashboard stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalNominations: 0,
    pendingNominations: 0,
    acceptedNominations: 0,
    rejectedNominations: 0,
  });

  // Nominations state
  const [nominations, setNominations] = useState([]);
  const [nomSearch, setNomSearch] = useState('');
  const [nomStatus, setNomStatus] = useState('All');
  const [nomPage, setNomPage] = useState(1);
  const [nomTotalPages, setNomTotalPages] = useState(1);
  const [selectedNomination, setSelectedNomination] = useState(null);
  const [remarksInput, setRemarksInput] = useState('');

  // Awards state
  const [awards, setAwards] = useState([]);
  const [editingAwardId, setEditingAwardId] = useState(null);
  const [awardForm, setAwardForm] = useState({
    title: '',
    description: '',
    eligibilityCriteria: '',
    categoryGroup: 'General',
    isActive: true,
  });

  // Users state
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);

  const [message, setMessage] = useState('');

  const loadStats = async () => {
    const res = await getAdminDashboardAPI(token);
    if (res.ok) setStats(res.data.stats);
  };

  const loadNominations = async (page = nomPage) => {
    const res = await getAdminNominationsAPI(
      { search: nomSearch.trim(), status: nomStatus, page, limit: 8 },
      token
    );
    if (res.ok) {
      setNominations(res.data.nominations || []);
      setNomTotalPages(res.data.pagination?.totalPages || 1);
    }
  };

  const loadAwards = async () => {
    const res = await getAdminAwardsAPI({ limit: 50 }, token);
    if (res.ok) setAwards(res.data.awards || []);
  };

  const loadUsers = async () => {
    const res = await getAdminUsersAPI({ search: userSearch.trim(), limit: 20 }, token);
    if (res.ok) setUsers(res.data.users || []);
  };

  useEffect(() => {
    setMessage('');
    if (activeTab === 'admin-dashboard') loadStats();
    if (activeTab === 'admin-nominations') {
      setNomPage(1);
      loadNominations(1);
    }
    if (activeTab === 'admin-awards') loadAwards();
    if (activeTab === 'admin-users') loadUsers();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'admin-nominations') {
      loadNominations(1);
      setNomPage(1);
    }
  }, [nomStatus]);

  const handleUpdateNomination = async (status) => {
    if (!selectedNomination) return;
    const res = await updateNominationStatusAPI(
      selectedNomination._id,
      { status, adminRemarks: remarksInput },
      token
    );
    if (res.ok) {
      setMessage(`Nomination ${selectedNomination.nominationId} marked as ${status}.`);
      setSelectedNomination(null);
      setRemarksInput('');
      loadNominations(nomPage);
      loadStats();
    }
  };

  const handleAwardSubmit = async (e) => {
    e.preventDefault();
    const res = editingAwardId
      ? await updateAwardAPI(editingAwardId, awardForm, token)
      : await createAwardAPI(awardForm, token);

    if (res.ok) {
      setMessage(editingAwardId ? 'Award category updated.' : 'Award category created.');
      setEditingAwardId(null);
      setAwardForm({
        title: '',
        description: '',
        eligibilityCriteria: '',
        categoryGroup: 'General',
        isActive: true,
      });
      loadAwards();
    } else {
      setMessage(res.data?.message || 'Could not save award category.');
    }
  };

  const handleToggleAwardActive = async (award) => {
    const res = await updateAwardAPI(award._id, { isActive: !award.isActive }, token);
    if (res.ok) {
      setMessage(`Award "${award.title}" ${!award.isActive ? 'activated' : 'deactivated'}.`);
      loadAwards();
    }
  };

  const handleViewUser = async (userId) => {
    const res = await getAdminUserDetailAPI(userId, token);
    if (res.ok) setSelectedUserDetail(res.data);
  };

  return (
    <div className="space-y-6">
      {message && (
        <div className="rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800">
          {message}
        </div>
      )}

      {/* DASHBOARD STATS */}
      {activeTab === 'admin-dashboard' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Admin Dashboard</h2>
            <p className="text-sm text-gray-500">Overview of registered users and nominations.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Registered Users', value: stats.totalUsers },
              { label: 'Total Nominations', value: stats.totalNominations },
              { label: 'Pending', value: stats.pendingNominations },
              { label: 'Accepted', value: stats.acceptedNominations },
              { label: 'Rejected', value: stats.rejectedNominations },
            ].map((card) => (
              <div key={card.label} className="rounded-lg border border-gray-200 bg-white p-4">
                <p className="text-xs font-medium uppercase text-gray-500">{card.label}</p>
                <p className="mt-2 text-2xl font-semibold text-gray-900">{card.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NOMINATION MANAGEMENT */}
      {activeTab === 'admin-nominations' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-gray-900">Nomination Management</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setNomPage(1);
                loadNominations(1);
              }}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                value={nomSearch}
                onChange={(e) => setNomSearch(e.target.value)}
                placeholder="Search ID, nominee, email..."
                className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
              />
              <select
                value={nomStatus}
                onChange={(e) => setNomStatus(e.target.value)}
                className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
              </select>
              <button
                type="submit"
                className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                Filter
              </button>
            </form>
          </div>

          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3">Nomination ID</th>
                  <th className="px-4 py-3">Nominee</th>
                  <th className="px-4 py-3">Award</th>
                  <th className="px-4 py-3">Submitted By</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {nominations.map((nom) => (
                  <tr key={nom._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs font-medium">{nom.nominationId}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{nom.nomineeName}</div>
                      <div className="text-xs text-gray-500">
                        {nom.email} • Age {nom.ageGroup}
                      </div>
                    </td>
                    <td className="px-4 py-3">{nom.awardId?.title || 'N/A'}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {nom.userId?.name} ({nom.userId?.email})
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[nom.status]
                          }`}
                      >
                        {nom.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedNomination(nom);
                          setRemarksInput(nom.adminRemarks || '');
                        }}
                        className="rounded border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
                {nominations.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                      No nominations match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {nomTotalPages > 1 && (
            <div className="flex items-center justify-end gap-2 text-sm">
              <button
                type="button"
                disabled={nomPage <= 1}
                onClick={() => {
                  const prev = nomPage - 1;
                  setNomPage(prev);
                  loadNominations(prev);
                }}
                className="rounded border border-gray-300 bg-white px-3 py-1 disabled:opacity-50 cursor-pointer"
              >
                Previous
              </button>
              <span className="text-gray-600">
                Page {nomPage} of {nomTotalPages}
              </span>
              <button
                type="button"
                disabled={nomPage >= nomTotalPages}
                onClick={() => {
                  const next = nomPage + 1;
                  setNomPage(next);
                  loadNominations(next);
                }}
                className="rounded border border-gray-300 bg-white px-3 py-1 disabled:opacity-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}

          {/* Review Modal */}
          {selectedNomination && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
              <div className="w-full max-w-lg rounded-lg border border-gray-200 bg-white p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                  <h3 className="text-base font-semibold text-gray-900">
                    Nomination Details ({selectedNomination.nominationId})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedNomination(null)}
                    className="text-gray-500 hover:text-gray-800 cursor-pointer"
                  >
                    <i className="fa-solid fa-xmark" />
                  </button>
                </div>

                <div className="space-y-2 text-sm text-gray-700">
                  <p>
                    <span className="font-medium">Award:</span> {selectedNomination.awardId?.title}
                  </p>
                  <p>
                    <span className="font-medium">Nominee:</span> {selectedNomination.nomineeName} (
                    {selectedNomination.nominationType}, Age {selectedNomination.ageGroup})
                  </p>
                  <p>
                    <span className="font-medium">Contact:</span> {selectedNomination.mobile} |{' '}
                    {selectedNomination.email}
                  </p>
                  <p>
                    <span className="font-medium">Social URL:</span> {selectedNomination.socialUrl}
                  </p>
                  <p>
                    <span className="font-medium">Biography:</span> {selectedNomination.bio}
                  </p>
                  {selectedNomination.ageGroup === '8-17' && (
                    <div className="rounded bg-gray-50 p-2.5 text-xs">
                      <span className="font-medium">Guardian:</span> {selectedNomination.guardianName}{' '}
                      ({selectedNomination.guardianRelation}) — {selectedNomination.guardianContact}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">Admin Remarks</label>
                  <textarea
                    rows={2}
                    value={remarksInput}
                    onChange={(e) => setRemarksInput(e.target.value)}
                    placeholder="Add review notes..."
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateNomination('Rejected')}
                    className="rounded-md border border-red-300 bg-red-50 px-4 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateNomination('Accepted')}
                    className="rounded-md bg-gray-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-gray-800 cursor-pointer"
                  >
                    Accept
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* AWARD MANAGEMENT */}
      {activeTab === 'admin-awards' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleAwardSubmit}
            className="rounded-lg border border-gray-200 bg-white p-5 space-y-3 h-fit"
          >
            <h3 className="text-base font-semibold text-gray-900">
              {editingAwardId ? 'Edit Award Category' : 'Create Award Category'}
            </h3>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">Title</label>
              <input
                type="text"
                value={awardForm.title}
                onChange={(e) => setAwardForm({ ...awardForm, title: e.target.value })}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">Category Group</label>
              <input
                type="text"
                value={awardForm.categoryGroup}
                onChange={(e) => setAwardForm({ ...awardForm, categoryGroup: e.target.value })}
                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">Description</label>
              <textarea
                rows={3}
                value={awardForm.description}
                onChange={(e) => setAwardForm({ ...awardForm, description: e.target.value })}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Eligibility Criteria
              </label>
              <textarea
                rows={2}
                value={awardForm.eligibilityCriteria}
                onChange={(e) =>
                  setAwardForm({ ...awardForm, eligibilityCriteria: e.target.value })
                }
                required
                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-md bg-gray-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-gray-800 cursor-pointer"
              >
                {editingAwardId ? 'Update Award' : 'Create Award'}
              </button>
              {editingAwardId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAwardId(null);
                    setAwardForm({
                      title: '',
                      description: '',
                      eligibilityCriteria: '',
                      categoryGroup: 'General',
                      isActive: true,
                    });
                  }}
                  className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {awards.map((award) => (
              <div
                key={award._id}
                className="rounded-lg border border-gray-200 bg-white p-4 flex flex-wrap items-start justify-between gap-4"
              >
                <div className="max-w-lg">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">{award.title}</h4>
                    <span
                      className={`rounded border px-2 py-0.5 text-xs ${award.isActive
                          ? 'border-green-200 bg-green-50 text-green-800'
                          : 'border-gray-200 bg-gray-100 text-gray-600'
                        }`}
                    >
                      {award.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{award.description}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Eligibility: {award.eligibilityCriteria}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAwardId(award._id);
                      setAwardForm({
                        title: award.title,
                        description: award.description,
                        eligibilityCriteria: award.eligibilityCriteria,
                        categoryGroup: award.categoryGroup,
                        isActive: award.isActive,
                      });
                    }}
                    className="rounded border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleAwardActive(award)}
                    className="rounded border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                  >
                    {award.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USER MANAGEMENT */}
      {activeTab === 'admin-users' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-gray-900">Registered Users</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadUsers();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name or email..."
                className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>

          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Nominations</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">{u.nominationCount}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleViewUser(u._id)}
                        className="rounded border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                      No registered users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {selectedUserDetail && (
            <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedUserDetail.user.name}</h3>
                  <p className="text-xs text-gray-500">{selectedUserDetail.user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUserDetail(null)}
                  className="text-xs text-gray-500 hover:text-gray-800 cursor-pointer"
                >
                  Close
                </button>
              </div>
              <p className="text-xs font-medium uppercase text-gray-500">Associated Nominations</p>
              {selectedUserDetail.nominations.length === 0 ? (
                <p className="text-sm text-gray-500">No nominations submitted by this user.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {selectedUserDetail.nominations.map((n) => (
                    <li
                      key={n._id}
                      className="flex flex-wrap items-center justify-between rounded border border-gray-200 bg-gray-50 px-3 py-2"
                    >
                      <span>
                        <span className="font-mono text-xs">{n.nominationId}</span> —{' '}
                        {n.awardId?.title} ({n.nomineeName})
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-xs ${STATUS_STYLE[n.status]}`}
                      >
                        {n.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
