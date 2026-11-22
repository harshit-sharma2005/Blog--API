import api from './axios';

export const authApi = {
  /** POST /api/auth/signin — returns { accessToken, tokenType } */
  login: (credentials) =>
    api.post('/auth/signin', credentials).then((r) => r.data),

  /** POST /api/auth/signup — returns { success, message } */
  register: (data) =>
    api.post('/auth/signup', data).then((r) => r.data),

  /** GET /api/users/me — returns { id, username, firstName, lastName, roles } */
  getCurrentUser: () =>
    api.get('/users/me').then((r) => r.data),

  /** GET /api/users/checkUsernameAvailability — returns { available } */
  checkUsername: (username) =>
    api.get('/users/checkUsernameAvailability', { params: { username } }).then((r) => r.data),

  /** GET /api/users/checkEmailAvailability — returns { available } */
  checkEmail: (email) =>
    api.get('/users/checkEmailAvailability', { params: { email } }).then((r) => r.data),
};
