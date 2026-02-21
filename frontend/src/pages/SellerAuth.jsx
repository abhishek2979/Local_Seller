import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Field, Btn } from './Auth';
import { Spinner } from '../components/UI';
import useGeoLocation from '../hooks/useGeoLocation';
import toast from 'react-hot-toast';

const CATEGORIES = ['grocery','vegetables & fruits','dairy & bakery','meat & poultry','electronics','clothing & fashion','hardware & tools','pharmacy & health','stationery & books','restaurant & food','beauty & cosmetics','other'];

export function SellerLogin() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { signInSeller, isLoggedIn, isSeller } = useAuth();
  const navigate = useNavigate();

  if (isLoggedIn && isSeller) { navigate('/seller/dashboard'); return null; }

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try { await signInSeller(form); navigate('/seller/dashboard'); }
    catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <Link to="/" className="text-xl font-bold text-blue-600">LocalSeller</Link>
          <h1 className="text-lg font-semibold text-gray-800 mt-2">Seller Sign In</h1>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <form onSubmit={submit} className="space-y-4">
            <Field label="Email"    name="email"    type="email"    value={form.email}    onChange={e => setForm({...form, email: e.target.value})}    required />
            <Field label="Password" name="password" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
            <Btn loading={loading}>Sign In as Seller</Btn>
          </form>
          <p className="text-center text-sm text-gray-600 mt-4">
            New seller? <Link to="/seller/register" className="text-blue-600 hover:underline">Register your shop</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export function SellerRegister() {
  const [step, setStep]       = useState(1);
  const [loading, setLoading] = useState(false);
  const [shopImg, setShopImg] = useState(null);
  const [qrImg,   setQrImg]   = useState(null);
  const shopImgRef = useRef();
  const qrRef      = useRef();
  const { signUpSeller } = useAuth();
  const navigate = useNavigate();
  const { location, error: locErr, loading: locLoading, getLocation } = useGeoLocation();

  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    shopName: '', description: '', category: '',
    address: '', city: '', pincode: '',
    latitude: '', longitude: '',
    cashOnDelivery: true,
    shopImageFile: null, qrCodeFile: null,
  });

  const h = e => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  useEffect(() => {
    if (location) setForm(p => ({ ...p, latitude: String(location.lat), longitude: String(location.lng) }));
  }, [location]);

  const handleFile = (field, setter) => e => {
    const file = e.target.files[0];
    if (!file) return;
    setForm(p => ({ ...p, [field]: file }));
    setter(URL.createObjectURL(file));
  };

  const next = e => {
    e.preventDefault();
    if (step === 1 && form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setStep(s => s + 1);
  };

  const submit = async e => {
    e.preventDefault();
    if (!form.latitude || !form.longitude) { toast.error('Please provide shop location'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'shopImageFile' || k === 'qrCodeFile') return;
        fd.append(k, v);
      });
      if (form.shopImageFile) fd.append('shopImage', form.shopImageFile);
      if (form.qrCodeFile)    fd.append('qrCode',    form.qrCodeFile);
      await signUpSeller(fd);
      navigate('/seller/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const steps = ['Account', 'Shop Info', 'Location'];

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-6">
          <Link to="/" className="text-xl font-bold text-blue-600">LocalSeller</Link>
          <h1 className="text-lg font-semibold text-gray-800 mt-1">Register Your Shop</h1>
        </div>

        {/* Steps */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-1.5 text-sm ${i + 1 === step ? 'text-blue-600 font-semibold' : i + 1 < step ? 'text-green-600' : 'text-gray-400'}`}>
                <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${i + 1 === step ? 'border-blue-600 bg-blue-50' : i + 1 < step ? 'border-green-500 bg-green-50' : 'border-gray-300'}`}>
                  {i + 1 < step ? '✓' : i + 1}
                </span>
                {s}
              </div>
              {i < steps.length - 1 && <div className={`h-px w-8 ${i + 1 < step ? 'bg-green-400' : 'bg-gray-300'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">

          {/* Step 1 */}
          {step === 1 && (
            <form onSubmit={next} className="space-y-4">
              <h2 className="font-semibold text-gray-800 mb-1">Your Account Details</h2>
              <Field label="Full Name"    name="name"     type="text"     value={form.name}     onChange={h} required />
              <Field label="Email"        name="email"    type="email"    value={form.email}    onChange={h} required />
              <Field label="Phone"        name="phone"    type="tel"      value={form.phone}    onChange={h} required placeholder="10-digit number" />
              <Field label="Password"     name="password" type="password" value={form.password} onChange={h} required placeholder="Min 6 characters" />
              <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md transition-colors">
                Next: Shop Info →
              </button>
            </form>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <form onSubmit={next} className="space-y-4">
              <h2 className="font-semibold text-gray-800 mb-1">Shop Details</h2>
              <Field label="Shop Name *" name="shopName" type="text" value={form.shopName} onChange={h} required />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                <select name="category" value={form.category} onChange={h} required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none">
                  <option value="">Select a category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea name="description" value={form.description} onChange={h} rows={2} placeholder="Briefly describe your shop..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:border-blue-500 outline-none resize-none" />
              </div>
              <Field label="Address *" name="address" type="text" value={form.address} onChange={h} required />
              <div className="grid grid-cols-2 gap-3">
                <Field label="City"    name="city"    type="text" value={form.city}    onChange={h} />
                <Field label="Pincode" name="pincode" type="text" value={form.pincode} onChange={h} />
              </div>
              {/* Shop image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Shop Image (optional)</label>
                <div onClick={() => shopImgRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center cursor-pointer hover:border-blue-400 transition-colors">
                  {shopImg
                    ? <img src={shopImg} alt="preview" className="h-20 mx-auto object-cover rounded" />
                    : <p className="text-sm text-gray-400">Click to upload shop photo</p>
                  }
                </div>
                <input ref={shopImgRef} type="file" accept="image/*" className="hidden" onChange={handleFile('shopImageFile', setShopImg)} />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="flex-1 py-2.5 border border-gray-300 text-gray-600 text-sm font-medium rounded-md hover:bg-gray-50">← Back</button>
                <button type="submit" className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md transition-colors">Next: Location →</button>
              </div>
            </form>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <form onSubmit={submit} className="space-y-4">
              <h2 className="font-semibold text-gray-800 mb-1">Location & Payment</h2>
              <button type="button" onClick={getLocation} disabled={locLoading}
                className="w-full py-2 border border-blue-300 text-blue-600 text-sm rounded-md hover:bg-blue-50 transition-colors disabled:opacity-60">
                {locLoading ? 'Detecting location...' : location ? 'Location detected ✓ (click to update)' : 'Use my current location'}
              </button>
              {locErr && <p className="text-xs text-red-500">{locErr}</p>}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Latitude *"  name="latitude"  type="number" step="any" value={form.latitude}  onChange={h} required placeholder="e.g. 27.27" />
                <Field label="Longitude *" name="longitude" type="number" step="any" value={form.longitude} onChange={h} required placeholder="e.g. 76.99" />
              </div>
              <p className="text-xs text-gray-500">Enter coordinates manually or use the button above to auto-detect.</p>

              <div className="border-t pt-3">
                <p className="text-sm font-medium text-gray-700 mb-2">Payment Methods</p>
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input type="checkbox" name="cashOnDelivery" checked={form.cashOnDelivery} onChange={h} className="accent-blue-600" />
                  Cash on Delivery
                </label>
                <div className="mt-3">
                  <label className="block text-sm text-gray-700 mb-1">QR Code for Payment (optional)</label>
                  <div onClick={() => qrRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center cursor-pointer hover:border-blue-400 transition-colors">
                    {qrImg
                      ? <img src={qrImg} alt="QR" className="h-24 mx-auto object-contain" />
                      : <p className="text-sm text-gray-400">Upload your UPI / Payment QR code</p>
                    }
                  </div>
                  <input ref={qrRef} type="file" accept="image/*" className="hidden" onChange={handleFile('qrCodeFile', setQrImg)} />
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(2)} className="flex-1 py-2.5 border border-gray-300 text-gray-600 text-sm font-medium rounded-md hover:bg-gray-50">← Back</button>
                <Btn loading={loading}>Register Shop</Btn>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-gray-500 mt-4">
          Already registered? <Link to="/seller/login" className="text-blue-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
