import axios from 'axios';

const api = axios.create({
  baseURL: 'https://bill-backend-8alq.onrender.com/api',
});

api.interceptors.request.use((config) => {
  const admin = JSON.parse(localStorage.getItem('adminToken'));
  if (admin && admin.token) {
    config.headers.Authorization = `Bearer ${admin.token}`;
  }
  return config;
});

export default api;
