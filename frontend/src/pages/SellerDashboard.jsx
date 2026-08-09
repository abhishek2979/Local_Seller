import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyShop, toggleShop, updateShop, deleteShop } from '../api/shopAPI';
import { getMyProducts, addProduct, updateProduct, deleteProduct, toggleProductAvailability, getSellerOrders, updateOrderStatus, getSellerStats } from '../api/productAPI';
import { useAuth } from '../context/AuthContext';
import { Loader, EmptyState, Spinner } from '../components/UI';
import { formatPrice, getImageUrl, ORDER_STATUS_LABEL } from '../utils/helpers';
import toast from 'react-hot-toast';

const UNITS = ['piece','kg','gram','litre','ml','pack','dozen','box'];

export default function SellerDashboard() {
  const [tab,      setTab]      = useState('overview');
  const [shop,     setShop]     = useState(null);
  const [products, setProducts] = useState([]);
  const [orders,   setOrders]   = useState([]);
  const [stats,    setStats]    = useState(null);
  const [loading,  setLoading]  = useState(true);
  const { logout } = useAuth();
  const navigate   = useNavigate();

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, p, st] = await Promise.all([getMyShop(), getMyProducts(), getSellerStats()]);
      setShop(s.data.data.shop);
      setProducts(p.data.data);
      setStats(st.data.data);
    } catch (err) { toast.error('Failed to load dashboard'); }
    finally { setLoading(false); }
  };

  const loadOrders = async () => {
    try { const r = await getSellerOrders({ limit: 30 }); setOrders(r.data.data); }
    catch { toast.error('Failed to load orders'); }
  };

  useEffect(() => { if (tab === 'orders') loadOrders(); }, [tab]);

  const handleToggleShop = async () => {
    try { const r = await toggleShop(shop._id); setShop(r.data.data); toast.success(r.data.message); }
    catch { toast.error('Failed'); }
  };

  if (loading) return <Loader message="Loading dashboard..." />;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 sticky top-14 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-gray-900">{shop?.shopName}</h1>
            <p className="text-xs text-gray-500 capitalize">{shop?.category}</p>
          </div>
          <button onClick={handleToggleShop}
            className={`text-xs px-3 py-1.5 rounded border font-medium transition-colors ${shop?.isActive ? 'border-green-400 text-green-700 bg-green-50 hover:bg-green-100' : 'border-gray-300 text-gray-600 bg-gray-50 hover:bg-gray-100'}`}>
            {shop?.isActive ? 'Shop: Open' : 'Shop: Closed'}
          </button>
        </div>
        <div className="max-w-6xl mx-auto px-4 flex gap-4 text-sm border-t border-gray-100">
          {['overview','products','orders'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`py-2.5 border-b-2 capitalize font-medium transition-colors ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
     {tab === 'overview' && <Overview stats={stats} shop={shop} setShop={setShop} navigate={navigate} logout={logout} />}
        {tab === 'products' && <Products products={products} setProducts={setProducts} />}
        {tab === 'orders'   && <Orders   orders={orders}     setOrders={setOrders}   loadOrders={loadOrders} />}
      </div>
    </div>
  );
}

function Overview({ stats, shop, setShop, navigate, logout }) {
const [showEdit,    setShowEdit]    = useState(false);
  const [saving,      setSaving]      = useState(false);
  const [deleting,    setDeleting]    = useState(false);
  const [shopImgPrev, setShopImgPrev] = useState(null);
  const [qrPrev,      setQrPrev]      = useState(null);
  const shopImgRef = useRef();
  const qrRef      = useRef();

  const CATEGORIES = ['grocery','vegetables & fruits','dairy & bakery','meat & poultry','electronics','clothing & fashion','hardware & tools','pharmacy & health','stationery & books','restaurant & food','beauty & cosmetics','other'];

  const [form, setForm] = useState({
    shopName:       shop?.shopName              || '',
    description:    shop?.description          || '',
    category:       shop?.category              || '',
    address:        shop?.location?.address    || '',
    city:           shop?.location?.city       || '',
    pincode:        shop?.location?.pincode    || '',
    cashOnDelivery: shop?.paymentMethods?.cashOnDelivery ?? true,
    shopImageFile:  null,
    qrCodeFile:     null,
  });

  const h = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleFile = (field, setter) => e => {
    const file = e.target.files[0];
    if (!file) return;
    setForm(f => ({ ...f, [field]: file }));
    setter(URL.createObjectURL(file));
  };

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      ['shopName','description','category','address','city','pincode'].forEach(k => fd.append(k, form[k]));
      fd.append('cashOnDelivery', form.cashOnDelivery);
      if (form.shopImageFile) fd.append('shopImage', form.shopImageFile);
      if (form.qrCodeFile)    fd.append('qrCode',    form.qrCodeFile);
      const res = await updateShop(shop._id, fd);
      setShop(res.data.data);
      setShowEdit(false);
      toast.success('Shop updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${shop.shopName}"?\n\nThis will also delete all products. This cannot be undone.`
    );
    if (!confirmed) return;
    setDeleting(true);
    try {
      await deleteShop(shop._id);
      toast.success('Shop deleted');
      logout();
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
      setDeleting(false);
    }
  };




  const cards = [
    { label: 'Total Orders', value: stats?.totalOrders || 0 },
    { label: 'Pending',      value: stats?.pending     || 0 },
    { label: 'Delivered',    value: stats?.delivered   || 0 },
    { label: 'Revenue',      value: `₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}` },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c => (
          <div key={c.label} className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-2xl font-bold text-gray-900">{c.value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>
      <div className="bg-white border border-gray-200 rounded-lg p-5">
       <div className="flex items-center justify-between mb-3">
  <h3 className="font-semibold text-gray-800 text-sm">Shop Details</h3>
  <button
    onClick={() => setShowEdit(true)}
    className="text-xs px-3 py-1.5 border border-blue-300 text-blue-600 rounded-md hover:bg-blue-50 transition-colors font-medium"
  >
    Edit Shop
  </button>
</div>




        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          {[['Shop Name', shop?.shopName], ['Category', shop?.category], ['Address', shop?.location?.address], ['City', shop?.location?.city],
            ['Cash on Delivery', shop?.paymentMethods?.cashOnDelivery ? 'Yes' : 'No'], ['QR Payment', shop?.paymentMethods?.qrCode ? 'Enabled' : 'Not set']
          ].map(([label, val]) => (
            <div key={label}>
              <p className="text-xs text-gray-400">{label}</p>
              <p className="text-gray-800 font-medium capitalize">{val || '—'}</p>
            </div>
          ))}
        </div>
        {shop?.paymentMethods?.qrCode && (
          <div className="mt-4">
            <p className="text-xs text-gray-400 mb-1">Payment QR Code</p>
            <img src={getImageUrl(shop.paymentMethods.qrCode)} alt="QR" className="w-28 h-28 object-contain border rounded" />
          </div>
        )}

 
        {/* Delete shop */}
        <div className="mt-5 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500 mb-2">Danger Zone</p>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="px-4 py-2 border border-red-300 text-red-600 text-xs font-medium rounded-md hover:bg-red-50 transition-colors disabled:opacity-60"
          >
            {deleting ? 'Deleting...' : 'Delete This Shop'}
          </button>
          <p className="text-[11px] text-gray-400 mt-1">This will permanently delete your shop and all its products.</p>
        </div>
      </div>

      {/* Edit Shop Modal */}
      {showEdit && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Edit Shop</h3>
            <form onSubmit={handleSave} className="space-y-3">
              <LInput label="Shop Name *" name="shopName" value={form.shopName} onChange={h} required />
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Category *</label>
                <select name="category" value={form.category} onChange={h} required
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:border-blue-500 outline-none">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Description</label>
                <textarea name="description" value={form.description} onChange={h} rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:border-blue-500 outline-none resize-none" />
              </div>
              <LInput label="Address" name="address" value={form.address} onChange={h} />
              <div className="grid grid-cols-2 gap-3">
                <LInput label="City"    name="city"    value={form.city}    onChange={h} />
                <LInput label="Pincode" name="pincode" value={form.pincode} onChange={h} />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input type="checkbox" name="cashOnDelivery" checked={form.cashOnDelivery} onChange={h} className="accent-blue-600" />
                Cash on Delivery
              </label>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Shop Image</label>
                <div onClick={() => shopImgRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded p-3 text-center cursor-pointer hover:border-blue-400 transition-colors">
                  {shopImgPrev
                    ? <img src={shopImgPrev} alt="" className="h-16 mx-auto object-cover rounded" />
                    : shop?.shopImage
                    ? <img src={getImageUrl(shop.shopImage)} alt="" className="h-16 mx-auto object-cover rounded" onError={e => e.target.style.display='none'} />
                    : <p className="text-xs text-gray-400 py-2">Click to upload new shop image</p>}
                </div>
                <input ref={shopImgRef} type="file" accept="image/*" className="hidden" onChange={handleFile('shopImageFile', setShopImgPrev)} />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">QR Code for Payment</label>
                <div onClick={() => qrRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded p-3 text-center cursor-pointer hover:border-blue-400 transition-colors">
                  {qrPrev
                    ? <img src={qrPrev} alt="" className="h-20 mx-auto object-contain" />
                    : shop?.paymentMethods?.qrCode
                    ? <img src={getImageUrl(shop.paymentMethods.qrCode)} alt="" className="h-20 mx-auto object-contain" onError={e => e.target.style.display='none'} />
                    : <p className="text-xs text-gray-400 py-2">Click to upload QR code</p>}
                </div>
                <input ref={qrRef} type="file" accept="image/*" className="hidden" onChange={handleFile('qrCodeFile', setQrPrev)} />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowEdit(false)}
                  className="flex-1 py-2 border border-gray-300 text-gray-600 text-sm rounded hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-1">
                  {saving ? <><Spinner size={14} /> Saving...</> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}    


function Products({ products, setProducts }) {
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [preview,  setPreview]  = useState(null);
  const imgRef = useRef();

  const blank = { name:'', description:'', price:'', mrp:'', category:'', unit:'piece', stock:'100', imageFile: null };
  const [form, setForm] = useState(blank);
  const h = e => setForm({ ...form, [e.target.name]: e.target.value });

  const openAdd  = ()  => { setEditing(null); setForm(blank); setPreview(null); setShowForm(true); };
  const openEdit = p   => { setEditing(p); setForm({ ...p, price: p.price, mrp: p.mrp||'', imageFile: null }); setPreview(getImageUrl(p.image)); setShowForm(true); };

  const submit = async e => {
    e.preventDefault(); setSaving(true);
    try {
      const fd = new FormData();
      ['name','description','price','mrp','category','unit','stock'].forEach(k => fd.append(k, form[k]));
      if (form.imageFile) fd.append('image', form.imageFile);
      if (editing) {
        const r = await updateProduct(editing._id, fd);
        setProducts(p => p.map(x => x._id === editing._id ? r.data.data : x));
        toast.success('Product updated');
      } else {
        const r = await addProduct(fd);
        setProducts(p => [r.data.data, ...p]);
        toast.success('Product added');
      }
      setShowForm(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    if (!confirm('Delete this product?')) return;
    try { await deleteProduct(id); setProducts(p => p.filter(x => x._id !== id)); toast.success('Deleted'); }
    catch { toast.error('Delete failed'); }
  };

  const handleToggle = async id => {
    try { const r = await toggleProductAvailability(id); setProducts(p => p.map(x => x._id === id ? r.data.data : x)); }
    catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-800">Products ({products.length})</h2>
        <button onClick={openAdd} className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors">
          + Add Product
        </button>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto p-5">
            <h3 className="font-semibold text-gray-900 mb-4">{editing ? 'Edit Product' : 'Add New Product'}</h3>
            <form onSubmit={submit} className="space-y-3">
              <LInput label="Product Name *" name="name" value={form.name} onChange={h} required />
              <LInput label="Category" name="category" value={form.category} onChange={h} placeholder="e.g. Dairy, Vegetables" />
              <div className="grid grid-cols-2 gap-3">
                <LInput label="Selling Price (₹) *" name="price" type="number" value={form.price} onChange={h} required />
                <LInput label="MRP (₹)" name="mrp" type="number" value={form.mrp} onChange={h} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Unit</label>
                  <select name="unit" value={form.unit} onChange={h} className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:border-blue-500 outline-none">
                    {UNITS.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
                <LInput label="Stock" name="stock" type="number" value={form.stock} onChange={h} />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Description</label>
                <textarea name="description" value={form.description} onChange={h} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:border-blue-500 outline-none resize-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Image</label>
                <div onClick={() => imgRef.current?.click()} className="border-2 border-dashed border-gray-300 rounded p-3 text-center cursor-pointer hover:border-blue-400 transition-colors">
                  {preview ? <img src={preview} alt="" className="h-16 mx-auto object-cover rounded" /> : <p className="text-xs text-gray-400">Click to upload</p>}
                </div>
                <input ref={imgRef} type="file" accept="image/*" className="hidden"
                  onChange={e => { const f = e.target.files[0]; if(f){ setForm(p=>({...p,imageFile:f})); setPreview(URL.createObjectURL(f)); }}} />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 border border-gray-300 text-gray-600 text-sm rounded hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-1">
                  {saving ? <Spinner size={14}/> : null} {editing ? 'Save' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {products.length === 0 ? (
        <EmptyState icon="📦" title="No products yet" subtitle="Add your first product to start selling"
          action={<button onClick={openAdd} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700">Add Product</button>} />
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-3 text-left">Product</th>
                <th className="px-4 py-3 text-left">Price</th>
                <th className="px-4 py-3 text-left hidden sm:table-cell">Stock</th>
                <th className="px-4 py-3 text-left hidden sm:table-cell">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map(p => (
                <tr key={p._id} className={`hover:bg-gray-50 ${!p.isAvailable ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                        {p.image ? <img src={getImageUrl(p.image)} alt="" className="w-full h-full object-cover" /> : <span className="text-xs">📦</span>}
                      </div>
                      <span className="font-medium text-gray-900 line-clamp-1">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{formatPrice(p.price)}<span className="text-gray-400 text-xs">/{p.unit}</span></td>
                  <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">{p.stock}</td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${p.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.isAvailable ? 'Available' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(p)}        className="text-blue-600 hover:underline text-xs">Edit</button>
                      <button onClick={() => handleToggle(p._id)} className="text-gray-500 hover:text-gray-800 text-xs">{p.isAvailable ? 'Hide' : 'Show'}</button>
                      <button onClick={() => handleDelete(p._id)} className="text-red-500 hover:underline text-xs">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Orders({ orders, setOrders, loadOrders }) {
  const [filter, setFilter] = useState('all');

  const handleStatus = async (id, status) => {
    try {
      const r = await updateOrderStatus(id, { status });
      setOrders(p => p.map(o => o._id === id ? r.data.data : o));
      toast.success(r.data.message);
    } catch { toast.error('Failed'); }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.orderStatus === filter);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-800">Orders ({orders.length})</h2>
        <button onClick={loadOrders} className="text-xs text-blue-600 hover:underline">Refresh</button>
      </div>
      <div className="flex gap-2 mb-4 flex-wrap">
        {['all','pending','confirmed','out_for_delivery','delivered','cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${filter === s ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600 hover:border-blue-400'}`}>
            {s === 'all' ? 'All' : s.replace(/_/g,' ')}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="📋" title="No orders" subtitle={filter === 'all' ? 'New orders will appear here' : `No ${filter} orders`} />
      ) : (
        <div className="space-y-3">
          {filtered.map(order => {
            const si = ORDER_STATUS_LABEL[order.orderStatus] || { label: order.orderStatus, color: 'bg-gray-100 text-gray-700' };
            return (
              <div key={order._id} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">#{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded ${si.color}`}>{si.label}</span>
                </div>
                <div className="text-sm bg-gray-50 rounded p-2 mb-3">
                  <p className="font-medium">{order.user?.name} — {order.user?.phone}</p>
                  <p className="text-gray-500 text-xs">{order.deliveryAddress?.street}, {order.deliveryAddress?.city}</p>
                  <p className="text-xs mt-0.5 font-medium">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'QR Payment'}</p>
                </div>
                <div className="space-y-1 text-sm mb-3">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between">
                      <span className="text-gray-700">{item.name} × {item.quantity}</span>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                  <div className="border-t pt-1 flex justify-between font-semibold">
                    <span>Total</span><span className="text-blue-600">{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>
                {!['delivered','cancelled'].includes(order.orderStatus) && (
                  <div className="flex gap-2 flex-wrap">
                    {['confirmed','processing','out_for_delivery','delivered','cancelled']
                      .filter(s => s !== order.orderStatus)
                      .map(s => (
                        <button key={s} onClick={() => handleStatus(order._id, s)}
                          className={`px-3 py-1 text-xs rounded border font-medium transition-colors ${s === 'cancelled' ? 'border-red-300 text-red-600 hover:bg-red-50' : 'border-blue-300 text-blue-600 hover:bg-blue-50'}`}>
                          Mark {s.replace(/_/g,' ')}
                        </button>
                      ))
                    }
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function LInput({ label, ...props }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>
      <input {...props} className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:border-blue-500 outline-none" />
    </div>
  );
}
