import api from './axios';

export const postsApi = {
  /** GET /api/posts — paginated list of all posts */
  getAll: (page = 0, size = 10) =>
    api.get('/posts', { params: { page, size } }).then((r) => r.data),

  /** GET /api/posts/:id — single post */
  getById: (id) =>
    api.get(`/posts/${id}`).then((r) => r.data),

  /** GET /api/posts/category/:id — posts filtered by category */
  getByCategory: (categoryId, page = 0, size = 10) =>
    api.get(`/posts/category/${categoryId}`, { params: { page, size } }).then((r) => r.data),

  /** GET /api/posts/tag/:id — posts filtered by tag */
  getByTag: (tagId, page = 0, size = 10) =>
    api.get(`/posts/tag/${tagId}`, { params: { page, size } }).then((r) => r.data),

  /** POST /api/posts — create new post (requires USER role) */
  create: (postData) =>
    api.post('/posts', postData).then((r) => r.data),

  /** PUT /api/posts/:id — update post */
  update: (id, postData) =>
    api.put(`/posts/${id}`, postData).then((r) => r.data),

  /** DELETE /api/posts/:id — delete post */
  delete: (id) =>
    api.delete(`/posts/${id}`).then((r) => r.data),

  /** GET /api/users/:username/posts — posts by a specific user */
  getByUser: (username, page = 0, size = 10) =>
    api.get(`/users/${username}/posts`, { params: { page, size } }).then((r) => r.data),
};
