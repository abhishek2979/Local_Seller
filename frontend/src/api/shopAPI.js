import API from './axiosConfig';

export const getAllShops     = (params) => API.get('/api/shops', { params });
export const getShop        = (id)     => API.get(`/api/shops/${id}`);
export const getNearbyShops = (params) => API.get('/api/shops/nearby', { params });
export const getMyShop      = ()       => API.get('/api/shops/my');
export const updateShop     = (id, formData) =>
  API.put(`/api/shops/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const toggleShop     = (id)     => API.patch(`/api/shops/${id}/toggle`);

export const deleteShop = (id) => API.delete(`/api/shops/${id}`);
