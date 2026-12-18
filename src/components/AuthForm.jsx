import { useState } from 'react';

function AuthForm({ mode, onModeChange, onSubmit, loading, feedback }) {
  const isRegister = mode === 'register';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) setValidationError('');
  };

  const handleModeSwitch = (nextMode) => {
    setValidationError('');
    onModeChange(nextMode);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isRegister && formData.name.trim().length < 2) {
      setValidationError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      setValidationError('Please enter a valid email address.');
      return;
    }
    if (formData.password.length < 6) {
      setValidationError('Password must be at least 6 characters.');
      return;
    }
    if (isRegister && formData.password !== formData.confirmPassword) {
      setValidationError('Passwords do not match.');
      return;
    }

    onSubmit({
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
    });
  };

  const activeError = validationError || (feedback?.type === 'error' ? feedback.message : '');

  return (
    <div className="mx-auto mt-10 w-full max-w-md rounded-lg border border-gray-200 bg-white p-6">
      <div className="mb-5 text-center">
        <h1 className="text-xl font-semibold text-gray-900">OCAI Awards 2026</h1>
        <p className="mt-1 text-sm text-gray-500">
          {isRegister ? 'Create a new account to submit nominations' : 'Sign in to your account'}
        </p>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2 rounded-md border border-gray-200 bg-gray-100 p-1">
        <button
          type="button"
          onClick={() => handleModeSwitch('login')}
          className={`rounded py-1.5 text-sm font-medium cursor-pointer ${
            !isRegister ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600'
          }`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => handleModeSwitch('register')}
          className={`rounded py-1.5 text-sm font-medium cursor-pointer ${
            isRegister ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600'
          }`}
        >
          Sign Up
        </button>
      </div>

      {activeError && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {activeError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {isRegister && (
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">
              Full Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 6 characters"
              className="w-full rounded-md border border-gray-300 px-3 py-2 pr-10 text-sm focus:border-gray-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 px-3 text-gray-500 hover:text-gray-800 cursor-pointer"
              aria-label="Toggle password"
            >
              <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
            </button>
          </div>
        </div>

        {isRegister && (
          <div>
            <label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium text-gray-700">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter password"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-700 focus:outline-none"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60 cursor-pointer"
        >
          {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
        </button>
      </form>

      <div className="mt-5 rounded-md border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600">
        <p className="font-medium text-gray-800">Demo Admin Account:</p>
        <p className="mt-0.5">Email: admin@ocaiawards.com | Password: Admin@123</p>
      </div>
    </div>
  );
}

export default AuthForm;
