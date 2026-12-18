import { useEffect, useState } from 'react';
import { getAwardsAPI } from '../services/allApi';

function AwardsList({ onNominate }) {
  const [awards, setAwards] = useState([]);
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryGroup, setCategoryGroup] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadAwards = async (nextPage = page) => {
    setLoading(true);
    const res = await getAwardsAPI({
      search: search.trim(),
      categoryGroup,
      page: nextPage,
      limit: 6,
    });
    if (res.ok) {
      setAwards(res.data.awards || []);
      setGroups(res.data.categoryGroups || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAwards(1);
    setPage(1);
  }, [categoryGroup]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadAwards(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Award Categories</h2>
          <p className="text-sm text-gray-500">
            Browse available OCAI Awards 2026 categories and click Nominate Now to apply.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search awards..."
            className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
          />
          <select
            value={categoryGroup}
            onChange={(e) => setCategoryGroup(e.target.value)}
            className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
          >
            <option value="All">All Groups</option>
            {groups.map((grp) => (
              <option key={grp} value={grp}>
                {grp}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading awards...
        </div>
      ) : awards.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No award categories found.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {awards.map((award) => (
            <div
              key={award._id}
              className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-gray-900">{award.title}</h3>
                  <span className="rounded border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                    {award.categoryGroup}
                  </span>
                </div>
                <p className="mt-2 text-sm text-gray-600">{award.description}</p>
                <div className="mt-3 rounded-md bg-gray-50 p-2.5 text-xs text-gray-700">
                  <span className="font-medium">Eligibility: </span>
                  {award.eligibilityCriteria}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => onNominate(award._id)}
                  className="rounded-md bg-gray-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-gray-800 cursor-pointer"
                >
                  Nominate Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => {
              const prev = page - 1;
              setPage(prev);
              loadAwards(prev);
            }}
            className="rounded border border-gray-300 bg-white px-3 py-1 disabled:opacity-50 cursor-pointer"
          >
            Previous
          </button>
          <span className="text-gray-600">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => {
              const next = page + 1;
              setPage(next);
              loadAwards(next);
            }}
            className="rounded border border-gray-300 bg-white px-3 py-1 disabled:opacity-50 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default AwardsList;
