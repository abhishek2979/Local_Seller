import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/UI';
import toast from 'react-hot-toast';

export function Login() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { signInUser, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from     = location.state?.from?.pathname || '/';

  if (isLoggedIn) { navigate(from, { replace: true }); return null; }

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try { await signInUser(form); navigate(from, { replace: true }); }
    catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <AuthBox title="Sign In">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" name="email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
        <Field label="Password" name="password" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
        <Btn loading={loading}>Sign In</Btn>
      </form>
      <p className="text-center text-sm text-gray-600 mt-4">
        New user? <Link to="/register" className="text-blue-600 hover:underline">Create account</Link>
      </p>
      <p className="text-center text-sm text-gray-500 mt-1">
        Seller? <Link to="/seller/login" className="text-blue-600 hover:underline">Sign in here</Link>
      </p>
    </AuthBox>
  );
}

export function Register() {
  const [form, setForm]       = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { signUpUser, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  if (isLoggedIn) { navigate('/'); return null; }

  const submit = async e => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try { await signUpUser(form); navigate('/'); }
    catch (err) { toast.error(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  const h = e => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <AuthBox title="Create Account">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full Name"    name="name"     type="text"     value={form.name}     onChange={h} required />
        <Field label="Email"        name="email"    type="email"    value={form.email}    onChange={h} required />
        <Field label="Phone Number" name="phone"    type="tel"      value={form.phone}    onChange={h} placeholder="10-digit number" />
        <Field label="Password"     name="password" type="password" value={form.password} onChange={h} required />
        <Btn loading={loading}>Create Account</Btn>
      </form>
      <p className="text-center text-sm text-gray-600 mt-4">
        Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Sign in</Link>
      </p>
    </AuthBox>
  );
}
function AuthBox({ title, children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <Link to="/" className="text-xl font-bold text-blue-600">LocalSeller</Link>
          <h1 className="text-lg font-semibold text-gray-800 mt-2">{title}</h1>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-6">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, ...props }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input {...props} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition" />
    </div>
  );
}

export function Btn({ loading, children, ...props }) {
  return (
    <button type="submit" disabled={loading} {...props}
      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
      {loading ? <Spinner /> : children}
    </button>
  );
}
