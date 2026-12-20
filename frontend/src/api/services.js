import { http } from './http.js';

const get = (url, params) => http.get(url, { params }).then((r) => r.data);
const post = (url, body) => http.post(url, body).then((r) => r.data);
const put = (url, body) => http.put(url, body).then((r) => r.data);
const patch = (url, body) => http.patch(url, body).then((r) => r.data);

export const api = {
  login: (b) => post('/auth/login', b),
  me: () => get('/auth/me'),
  catalogos: () => get('/catalogos'),
  ordenes: { list: (p) => get('/ordenes', p), get: (id) => get(`/ordenes/${id}`), create: (b) => post('/ordenes', b), update: (id, b) => put(`/ordenes/${id}`, b), accion: (id, b) => post(`/ordenes/${id}/accion`, b) },
  requerimientos: { list: (p) => get('/requerimientos', p), get: (id) => get(`/requerimientos/${id}`), create: (b) => post('/requerimientos', b), update: (id, b) => put(`/requerimientos/${id}`, b), accion: (id, b) => post(`/requerimientos/${id}/accion`, b) },
  notas: { list: () => get('/notas-entrada'), create: (b) => post('/notas-entrada', b) },
  guias: { list: () => get('/guias'), create: (b) => post('/guias', b) },
  inventario: (p) => get('/inventario', p),
  usuarios: { list: () => get('/usuarios'), create: (b) => post('/usuarios', b), update: (id, b) => patch(`/usuarios/${id}`, b) },
  historial: (p) => get('/historial', p),
};
