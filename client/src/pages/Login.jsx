import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import Card from '../components/Card.jsx';

const demoCredentials = {
  employee: { email: 'employee1@hrcloud.com', password: 'password123' },
  admin: { email: 'admin@hrcloud.com', password: 'admin123' }
};

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState('employee');
  const [email, setEmail] = useState(demoCredentials.employee.email);
  const [password, setPassword] = useState(demoCredentials.employee.password);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectRole = (selected) => {
    setRole(selected);
    setEmail(demoCredentials[selected].email);
    setPassword(demoCredentials[selected].password);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/app/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to sign in. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-6 py-6 min-h-screen flex items-center justify-center">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-indigo-700 text-white rounded-xl p-6 shadow-lg flex flex-col justify-between max-w-full overflow-hidden">
          <div>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-white text-gray-900 flex items-center justify-center font-semibold text-lg">HC</div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-white/70">HR Cloud</p>
                <h1 className="text-2xl font-semibold">Employee Productivity Platform</h1>
              </div>
            </div>
            <p className="mt-8 text-white/80 text-sm leading-relaxed">
              Monitor attendance, streamline leave approvals, and keep payroll aligned across teams in one unified workspace.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            <div className="bg-white/8 rounded-lg p-4">
              <p className="text-xs uppercase tracking-wide text-white/70">Demo Employee</p>
              <p className="text-sm font-semibold mt-2">employee1@hrcloud.com</p>
              <p className="text-xs text-white/70">password123</p>
            </div>
            <div className="bg-white/8 rounded-lg p-4">
              <p className="text-xs uppercase tracking-wide text-white/70">Demo Admin</p>
              <p className="text-sm font-semibold mt-2">admin@hrcloud.com</p>
              <p className="text-xs text-white/70">admin123</p>
            </div>
          </div>
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900">Sign in to HR Cloud</h2>
          <p className="text-sm text-gray-600 mt-2">Choose a role and continue with demo credentials.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            {[
              { key: 'employee', label: 'Employee', description: 'Self-service access' },
              { key: 'admin', label: 'Admin', description: 'People operations' }
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => selectRole(item.key)}
                className={`border rounded-xl p-4 text-left transition ${
                  role === item.key ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon name={item.key === 'admin' ? 'users' : 'sun'} className="h-5 w-5" />
                  <p className="font-semibold text-gray-900">{item.label}</p>
                </div>
                <p className="text-xs text-gray-600 mt-2">{item.description}</p>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-gray-600">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full max-w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm"
                required
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-gray-600">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full max-w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm"
                required
              />
            </div>
            {error ? <p className="text-sm text-rose-500">{error}</p> : null}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white rounded-lg px-4 py-2 font-medium hover:bg-indigo-700 transition"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-gray-900 font-semibold hover:underline">
              Sign up
            </Link>
          </p>
        </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;
