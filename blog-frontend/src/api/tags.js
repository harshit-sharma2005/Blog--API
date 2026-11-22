import api from './axios';

export const tagsApi = {
  getAll: (page = 0, size = 30) =>
    api.get('/tags', { params: { page, size } }).then((r) => r.data),

  getById: (id) =>
    api.get(`/tags/${id}`).then((r) => r.data),

  create: (data) =>
    api.post('/tags', data).then((r) => r.data),

  update: (id, data) =>
    api.put(`/tags/${id}`, data).then((r) => r.data),

  delete: (id) =>
    api.delete(`/tags/${id}`).then((r) => r.data),
};
