import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMe, updateProfile, changePassword } from '../api/authAPI';
import { Spinner } from '../components/UI';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, setUser, isSeller } = useAuth();

  const [profile,  setProfile]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [pwSaving, setPwSaving] = useState(false);

  const [form, setForm] = useState({
    name: '', phone: '', street: '', city: '', pincode: '',
  });
  const [pw, setPw] = useState({
    currentPassword: '', newPassword: '', confirmPassword: '',
  });

  useEffect(() => {
    getMe()
      .then(r => {
        const d = r.data.data;
        setProfile(d);
        setForm({
          name:    d.name    || '',
          phone:   d.phone   || '',
          street:  d.address?.street  || '',
          city:    d.address?.city    || '',
          pincode: d.address?.pincode || '',
        });
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const h = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleProfileSave = async e => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      const res = await updateProfile(form);
      setProfile(res.data.data);
      // Update name in navbar too
      setUser(u => ({ ...u, name: form.name }));
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handlePasswordSave = async e => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (pw.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setPwSaving(true);
    try {
      await changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      toast.success('Password changed successfully');
      setPw({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally { setPwSaving(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-xl font-bold text-gray-900 mb-6">My Profile</h1>

        {/* Account badge */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-5 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 font-bold text-lg flex items-center justify-center shrink-0">
            {profile?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{profile?.name}</p>
            <p className="text-sm text-gray-500">{profile?.email}</p>
            <span className={`text-xs font-medium px-2 py-0.5 rounded mt-0.5 inline-block ${isSeller ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
              {isSeller ? 'Seller Account' : 'Buyer Account'}
            </span>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-5 mb-5">
          <h2 className="text-sm font-bold text-gray-800 mb-4">Personal Information</h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <FInput
                label="Full Name *"
                name="name"
                value={form.name}
                onChange={h}
                required
              />
              <FInput
                label="Phone Number"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={h}
                placeholder="10-digit number"
              />
            </div>

            <FInput
              label="Email Address"
              value={profile?.email || ''}
              disabled
              className="bg-gray-50 text-gray-400 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 -mt-2">Email cannot be changed.</p>

            {/* Address — for both user and seller */}
            <div className="border-t pt-4">
              <p className="text-sm font-semibold text-gray-700 mb-3">
                {isSeller ? 'Personal Address' : 'Default Delivery Address'}
              </p>
              <div className="space-y-3">
                <FInput
                  label="Street / Area"
                  name="street"
                  value={form.street}
                  onChange={h}
                  placeholder="House no, street, area"
                />
                <div className="grid grid-cols-2 gap-3">
                  <FInput label="City"    name="city"    value={form.city}    onChange={h} />
                  <FInput label="Pincode" name="pincode" value={form.pincode} onChange={h} />
                </div>
              </div>
              {!isSeller && (
                <p className="text-xs text-gray-400 mt-1">
                  This address will be pre-filled at checkout.
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2 transition-colors"
              >
                {saving ? <><Spinner size={14} /> Saving...</> : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
        {isSeller && profile?.shop && (
          <div className="bg-white border border-gray-200 rounded-lg p-5 mb-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-gray-800">Your Shop</h2>
              <a href="/seller/dashboard" className="text-xs text-blue-600 hover:underline">
                Manage in Dashboard →
              </a>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              {[
                ['Shop Name',  profile.shop.shopName],
                ['Category',   profile.shop.category],
                ['Address',    profile.shop.location?.address],
                ['City',       profile.shop.location?.city],
                ['Status',     profile.shop.isActive ? 'Open' : 'Closed'],
                ['COD',        profile.shop.paymentMethods?.cashOnDelivery ? 'Enabled' : 'Disabled'],
              ].map(([label, val]) => (
                <div key={label}>
                  <p className="text-xs text-gray-400">{label}</p>
                  <p className="text-gray-800 font-medium capitalize">{val || '—'}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="text-sm font-bold text-gray-800 mb-4">Change Password</h2>
          <form onSubmit={handlePasswordSave} className="space-y-3">
            <FInput
              label="Current Password"
              name="currentPassword"
              type="password"
              value={pw.currentPassword}
              onChange={e => setPw(p => ({ ...p, currentPassword: e.target.value }))}
              required
            />
            <div className="grid sm:grid-cols-2 gap-3">
              <FInput
                label="New Password"
                name="newPassword"
                type="password"
                value={pw.newPassword}
                onChange={e => setPw(p => ({ ...p, newPassword: e.target.value }))}
                required
                placeholder="Min 6 characters"
              />
              <FInput
                label="Confirm New Password"
                name="confirmPassword"
                type="password"
                value={pw.confirmPassword}
                onChange={e => setPw(p => ({ ...p, confirmPassword: e.target.value }))}
                required
              />
            </div>
            {pw.newPassword && pw.confirmPassword && pw.newPassword !== pw.confirmPassword && (
              <p className="text-xs text-red-500">Passwords do not match</p>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={pwSaving}
                className="px-6 py-2.5 bg-gray-800 text-white text-sm font-semibold rounded-md hover:bg-gray-900 disabled:opacity-60 flex items-center gap-2 transition-colors"
              >
                {pwSaving ? <><Spinner size={14} /> Updating...</> : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function FInput({ label, className = '', ...props }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <input
        {...props}
        className={`w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:border-blue-500 outline-none transition ${className}`}
      />
    </div>
  );
}
