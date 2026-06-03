import axios from 'axios';

const makeClient = (baseURL) => {
  const client = axios.create({ baseURL });
  client.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  client.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err.response?.status === 401) {
        localStorage.clear();
        window.location.href = '/login';
      }
      return Promise.reject(err);
    }
  );
  return client;
};

export const authApi       = makeClient('http://localhost:3001');
export const userApi       = makeClient('http://localhost:3002');
export const extApi        = makeClient('http://localhost:3003');
export const inspectionApi = makeClient('http://localhost:3004');
export const reportApi     = makeClient('http://localhost:3005');
export const notifApi      = makeClient('http://localhost:3006');
