function Navbar({ user, activeTab, onSelectTab, onLogout }) {
  const customerTabs = [
    { id: 'awards', label: 'Awards', icon: 'fa-trophy' },
    { id: 'nominate', label: 'Nominate', icon: 'fa-pen-to-square' },
    { id: 'my-nominations', label: 'My Nominations', icon: 'fa-list-check' },
  ];

  const adminTabs = [
    { id: 'admin-dashboard', label: 'Dashboard', icon: 'fa-chart-simple' },
    { id: 'admin-nominations', label: 'Nominations', icon: 'fa-inbox' },
    { id: 'admin-awards', label: 'Awards', icon: 'fa-award' },
    { id: 'admin-users', label: 'Users', icon: 'fa-users' },
  ];

  const tabs = user?.role === 'admin' ? adminTabs : customerTabs;

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-2">
          <i className="fa-solid fa-award text-gray-800" />
          <span className="text-base font-semibold text-gray-900">OCAI Awards 2026</span>
          <span className="rounded border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
            {user?.role === 'admin' ? 'Admin' : 'Portal'}
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <i className={`fa-solid ${tab.icon} mr-1.5`} />
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 text-sm">
          <span className="text-gray-600">{user?.name}</span>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            <i className="fa-solid fa-right-from-bracket mr-1" />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
