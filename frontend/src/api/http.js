import axios from 'axios';

export const TOKEN_KEY = 'loginka_token';

export const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api' });

http.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si el token expira o es inválido, se cierra la sesión
http.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) {
      sessionStorage.removeItem(TOKEN_KEY);
      window.location.assign('/login');
    }
    return Promise.reject(error);
  },
);

export const errorMessage = (e) =>
  e.response?.data?.detalles?.map((d) => d.mensaje).join('. ') || e.response?.data?.error || 'No se pudo conectar con el servidor';
