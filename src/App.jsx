import { useEffect, useState } from 'react';
import AdminDashboard from './components/AdminDashboard';
import AuthForm from './components/AuthForm';
import AwardsList from './components/AwardsList';
import MyNominations from './components/MyNominations';
import Navbar from './components/Navbar';
import NominationForm from './components/NominationForm';
import { getProfileAPI, loginAPI, registerAPI } from './services/allApi';

const TOKEN_STORAGE_KEY = 'ocai_auth_token';

function App() {
  const [authMode, setAuthMode] = useState('login');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));
  const [feedback, setFeedback] = useState(null);

  const [activeTab, setActiveTab] = useState('awards');
  const [selectedAwardId, setSelectedAwardId] = useState('');

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!savedToken) {
      setInitializing(false);
      return;
    }

    const restoreSession = async () => {
      const res = await getProfileAPI(savedToken);
      if (res.ok && res.data?.user) {
        setUser(res.data.user);
        setToken(savedToken);
        setActiveTab(res.data.user.role === 'admin' ? 'admin-dashboard' : 'awards');
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken('');
        setUser(null);
      }
      setInitializing(false);
    };

    restoreSession();
  }, []);

  const handleAuthSubmit = async (credentials) => {
    setLoading(true);
    setFeedback(null);

    const apiCall = authMode === 'register' ? registerAPI : loginAPI;
    const payload =
      authMode === 'register'
        ? credentials
        : { email: credentials.email, password: credentials.password };

    const res = await apiCall(payload);
    setLoading(false);

    if (res.ok && res.data?.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      setActiveTab(res.data.user.role === 'admin' ? 'admin-dashboard' : 'awards');
    } else {
      setFeedback({
        type: 'error',
        message: res.data?.message || 'Authentication failed.',
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setUser(null);
    setFeedback(null);
    setSelectedAwardId('');
  };

  const handleNominateFromCard = (awardId) => {
    setSelectedAwardId(awardId);
    setActiveTab('nominate');
  };

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 text-sm text-gray-600">
        Loading session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-8">
        <AuthForm
          mode={authMode}
          onModeChange={(next) => {
            setAuthMode(next);
            setFeedback(null);
          }}
          onSubmit={handleAuthSubmit}
          loading={loading}
          feedback={feedback}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar
        user={user}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-6xl px-4 py-6">
        {user.role === 'admin' ? (
          <AdminDashboard token={token} activeTab={activeTab} />
        ) : (
          <>
            {activeTab === 'awards' && <AwardsList onNominate={handleNominateFromCard} />}
            {activeTab === 'nominate' && (
              <NominationForm
                token={token}
                user={user}
                selectedAwardId={selectedAwardId}
                onSuccess={() => {}}
              />
            )}
            {activeTab === 'my-nominations' && <MyNominations token={token} />}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
