import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import Card from '../components/Card.jsx';
import api from '../services/api.js';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    department: '',
    role: 'employee'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match');
    }

    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        department: form.department
      });

      await login(form.email, form.password);
      navigate(data.user?.role === 'admin' ? '/admin/dashboard' : '/app/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-6 py-6 min-h-screen flex items-center justify-center">
        <div className="w-full max-w-md">
          <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-lg font-semibold">
              HC
            </div>
            <div>
              <p className="text-sm uppercase tracking-wide text-gray-800">HR Cloud</p>
              <p className="text-xs text-gray-600">Create your account</p>
            </div>
          </div>

          <h2 className="text-xl font-semibold text-gray-900">Register</h2>
          <p className="text-sm text-gray-600 mt-1 mb-6">Join the team platform</p>

          {error && (
            <div className="mb-4 p-3 bg-rose-100 border border-rose-500 rounded-lg text-sm text-rose-500">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-gray-600">Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-2 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm"
                required
              />
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-gray-600">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-2 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-gray-600">Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="mt-2 w-full max-w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm"
                  required
                  minLength={6}
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-gray-600">Confirm</label>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="mt-2 w-full max-w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-gray-600">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="mt-2 w-full max-w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm"
                >
                  <option value="employee">Employee</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-gray-600">Department</label>
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="mt-2 w-full max-w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm"
                  placeholder="Optional"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
            className="w-full bg-indigo-600 text-white rounded-lg px-4 py-2 font-medium hover:bg-indigo-700 transition mt-4 whitespace-nowrap"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-gray-900 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Register;
