import API from './api';

export const login = async (credentials: { username: string; password?: string }) => {
  const response = await API.post('/auth/login', credentials);
  if (response.data.success && response.data.token) {
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  return response.data;
};

export const logout = async () => {
  try {
    await API.post('/auth/logout');
  } catch (err) {
    console.error(err);
  } finally {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

export const getMe = async () => {
  const response = await API.get('/auth/me');
  return response.data;
};
