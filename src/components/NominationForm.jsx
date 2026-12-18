import { useEffect, useState } from 'react';
import { getAwardsAPI, submitNominationAPI } from '../services/allApi';

function NominationForm({ token, user, selectedAwardId, onSuccess }) {
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [formData, setFormData] = useState({
    nominationType: 'Self',
    nomineeName: user?.name || '',
    awardId: selectedAwardId || '',
    ageGroup: '18-25',
    mobile: '',
    email: user?.email || '',
    socialUrl: '',
    bio: '',
    guardianName: '',
    guardianContact: '',
    guardianRelation: '',
  });

  useEffect(() => {
    const fetchAllActive = async () => {
      const res = await getAwardsAPI({ limit: 50 });
      if (res.ok) {
        const list = res.data.awards || [];
        setAwards(list);
        setFormData((prev) => ({
          ...prev,
          awardId: selectedAwardId || prev.awardId || list[0]?._id || '',
        }));
      }
    };
    fetchAllActive();
  }, [selectedAwardId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'nominationType') {
      setFormData((prev) => ({
        ...prev,
        nominationType: value,
        nomineeName: value === 'Self' ? user?.name || '' : '',
        email: value === 'Self' ? user?.email || '' : '',
      }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (formData.ageGroup === '8-17') {
      if (
        !formData.guardianName.trim() ||
        !formData.guardianContact.trim() ||
        !formData.guardianRelation.trim()
      ) {
        setFeedback({
          type: 'error',
          message: 'Parent/legal guardian details are required for age group 8-17.',
        });
        return;
      }
    }

    setLoading(true);
    const res = await submitNominationAPI(formData, token);
    setLoading(false);

    if (res.ok) {
      setFeedback({
        type: 'success',
        message: `Nomination submitted! Your Nomination ID is ${res.data.nomination.nominationId}`,
      });
      setFormData((prev) => ({
        ...prev,
        mobile: '',
        socialUrl: '',
        bio: '',
        guardianName: '',
        guardianContact: '',
        guardianRelation: '',
      }));
      if (onSuccess) onSuccess(res.data.nomination);
    } else {
      setFeedback({
        type: 'error',
        message: res.data?.message || 'Failed to submit nomination.',
      });
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-lg border border-gray-200 bg-white p-6">
      <div className="mb-5 border-b border-gray-100 pb-4">
        <h2 className="text-lg font-semibold text-gray-900">Submit Nomination</h2>
        <p className="mt-1 text-sm text-gray-500">
          You can submit nominations in up to 2 distinct award categories.
        </p>
      </div>

      {feedback && (
        <div
          className={`mb-4 rounded-md border px-3 py-2 text-sm ${
            feedback.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nominating For</label>
            <select
              name="nominationType"
              value={formData.nominationType}
              onChange={handleChange}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
            >
              <option value="Self">Self</option>
              <option value="Someone">Someone Else</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Award Category</label>
            <select
              name="awardId"
              value={formData.awardId}
              onChange={handleChange}
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
            >
              <option value="">Select a category</option>
              {awards.map((award) => (
                <option key={award._id} value={award._id}>
                  {award.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nominee Name</label>
            <input
              type="text"
              name="nomineeName"
              value={formData.nomineeName}
              onChange={handleChange}
              required
              placeholder="Full name of nominee"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Age Group</label>
            <select
              name="ageGroup"
              value={formData.ageGroup}
              onChange={handleChange}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
            >
              <option value="8-17">8-17 years</option>
              <option value="18-25">18-25 years</option>
              <option value="26-40">26-40 years</option>
              <option value="41+">41+ years</option>
            </select>
          </div>
        </div>

        {formData.ageGroup === '8-17' && (
          <div className="rounded-md border border-gray-200 bg-gray-50 p-4 space-y-3">
            <p className="text-sm font-medium text-gray-800">
              Parent / Legal Guardian Information (Required for ages 8-17)
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">Guardian Name</label>
                <input
                  type="text"
                  name="guardianName"
                  value={formData.guardianName}
                  onChange={handleChange}
                  required
                  placeholder="Full name"
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">Guardian Contact</label>
                <input
                  type="text"
                  name="guardianContact"
                  value={formData.guardianContact}
                  onChange={handleChange}
                  required
                  placeholder="Phone number"
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">Relationship</label>
                <input
                  type="text"
                  name="guardianRelation"
                  value={formData.guardianRelation}
                  onChange={handleChange}
                  required
                  placeholder="Parent / Guardian"
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-gray-700 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Mobile Number</label>
            <input
              type="text"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              required
              placeholder="e.g. 9876543210"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="nominee@example.com"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Social Media Profile URL
          </label>
          <input
            type="url"
            name="socialUrl"
            value={formData.socialUrl}
            onChange={handleChange}
            required
            placeholder="https://linkedin.com/in/username"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Introduction / Short Biography
          </label>
          <textarea
            name="bio"
            rows={4}
            value={formData.bio}
            onChange={handleChange}
            required
            placeholder="Describe key achievements and impact (minimum 10 characters)..."
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60 cursor-pointer"
        >
          {loading ? 'Submitting...' : 'Submit Nomination'}
        </button>
      </form>
    </div>
  );
}

export default NominationForm;
