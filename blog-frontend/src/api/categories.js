import api from './axios';

export const categoriesApi = {
  /** GET /api/categories — paginated categories */
  getAll: (page = 0, size = 30) =>
    api.get('/categories', { params: { page, size } }).then((r) => r.data),

  /** GET /api/categories/:id — single category */
  getById: (id) =>
    api.get(`/categories/${id}`).then((r) => r.data),

  /** POST /api/categories — create category */
  create: (data) =>
    api.post('/categories', data).then((r) => r.data),

  /** PUT /api/categories/:id — update category */
  update: (id, data) =>
    api.put(`/categories/${id}`, data).then((r) => r.data),

  /** DELETE /api/categories/:id — delete category */
  delete: (id) =>
    api.delete(`/categories/${id}`).then((r) => r.data),
};
