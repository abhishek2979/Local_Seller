import API from './axiosConfig';

export const registerUser   = data     => API.post('/api/auth/user/register', data);
export const loginUser      = data     => API.post('/api/auth/user/login', data);
export const registerSeller = formData =>
  API.post('/api/auth/seller/register', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const loginSeller    = data     => API.post('/api/auth/seller/login', data);
export const getMe          = ()       => API.get('/api/auth/me');
export const updateProfile  = data     => API.put('/api/auth/me', data);
export const changePassword = data     => API.put('/api/auth/change-password', data);
