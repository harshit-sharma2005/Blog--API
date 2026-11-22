import api from './axios';

export const commentsApi = {
  /** GET /api/posts/:postId/comments — paginated comments for a post */
  getAll: (postId, page = 0, size = 30) =>
    api.get(`/posts/${postId}/comments`, { params: { page, size } }).then((r) => r.data),

  /** GET /api/posts/:postId/comments/:id — single comment */
  getById: (postId, commentId) =>
    api.get(`/posts/${postId}/comments/${commentId}`).then((r) => r.data),

  /** POST /api/posts/:postId/comments — add comment (requires USER role) */
  create: (postId, commentData) =>
    api.post(`/posts/${postId}/comments`, commentData).then((r) => r.data),

  /** PUT /api/posts/:postId/comments/:id — update comment */
  update: (postId, commentId, commentData) =>
    api.put(`/posts/${postId}/comments/${commentId}`, commentData).then((r) => r.data),

  /** DELETE /api/posts/:postId/comments/:id — delete comment */
  delete: (postId, commentId) =>
    api.delete(`/posts/${postId}/comments/${commentId}`).then((r) => r.data),
};
