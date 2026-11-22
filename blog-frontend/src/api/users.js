import api from './axios';

export const usersApi = {
  /** GET /api/users/:username/profile */
  getProfile: (username) =>
    api.get(`/users/${username}/profile`).then((r) => r.data),

  /** PUT /api/users/:username — update user */
  update: (username, data) =>
    api.put(`/users/${username}`, data).then((r) => r.data),

  /** DELETE /api/users/:username — delete user */
  delete: (username) =>
    api.delete(`/users/${username}`).then((r) => r.data),

  /** PUT /api/users/setOrUpdateInfo — update profile info (address, phone, etc.) */
  updateInfo: (data) =>
    api.put('/users/setOrUpdateInfo', data).then((r) => r.data),

  /** POST /api/users — create user (ADMIN only) */
  create: (data) =>
    api.post('/users', data).then((r) => r.data),

  /** PUT /api/users/:username/giveAdmin — grant admin (ADMIN only) */
  giveAdmin: (username) =>
    api.put(`/users/${username}/giveAdmin`).then((r) => r.data),

  /** PUT /api/users/:username/takeAdmin — revoke admin (ADMIN only) */
  takeAdmin: (username) =>
    api.put(`/users/${username}/takeAdmin`).then((r) => r.data),
};
