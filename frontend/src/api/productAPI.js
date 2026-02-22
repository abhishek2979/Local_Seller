import API from './axiosConfig';
export const addProduct        = (formData) =>
  API.post('/api/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const getMyProducts     = ()         => API.get('/api/products/my');
export const getProductsByShop = (shopId, params) => API.get(`/api/products/shop/${shopId}`, { params });
export const getProduct        = (id)       => API.get(`/api/products/${id}`);
export const updateProduct     = (id, formData) =>
  API.put(`/api/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteProduct     = (id)       => API.delete(`/api/products/${id}`);
export const toggleProductAvailability = (id) => API.patch(`/api/products/${id}/toggle`);
export const placeOrder        = (data)     => API.post('/api/orders', data);
export const getMyOrders       = ()         => API.get('/api/orders/my');
export const getOrder          = (id)       => API.get(`/api/orders/${id}`);
export const cancelOrder       = (id, data) => API.patch(`/api/orders/${id}/cancel`, data);

// Seller order management
export const getSellerOrders   = (params)   => API.get('/api/orders/seller/all', { params });
export const getSellerStats    = ()         => API.get('/api/orders/seller/stats');
export const updateOrderStatus = (id, data) => API.patch(`/api/orders/${id}/status`, data);
export const searchProducts    = (params)   => API.get('/api/search/products', { params });
export const searchShops       = (params)   => API.get('/api/search/shops', { params });
export const globalSearch      = (params)   => API.get('/api/search', { params });
