import api from '../api/axios';

export const interactionService = {
  // Bookmarks
  getBookmarks: (params) => api.get('/bookmarks', { params }).then((r) => r.data),
  addBookmark: (resourceId) => api.post(`/bookmarks/${resourceId}`).then((r) => r.data),
  removeBookmark: (resourceId) => api.delete(`/bookmarks/${resourceId}`).then((r) => r.data),

  // Reviews
  getReviews: (resourceId, params) =>
    api.get(`/resources/${resourceId}/reviews`, { params }).then((r) => r.data),
  createReview: (resourceId, data) =>
    api.post(`/resources/${resourceId}/reviews`, data).then((r) => r.data),
  updateReview: (reviewId, data) => api.put(`/reviews/${reviewId}`, data).then((r) => r.data),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`).then((r) => r.data),

  // Reports
  createReport: (data) => api.post('/reports', data).then((r) => r.data),
  getMyReports: () => api.get('/reports/my-reports').then((r) => r.data),

  // User Profile & History
  getProfile: () => api.get('/users/profile').then((r) => r.data),
  updateProfile: (data) => api.put('/users/profile', data).then((r) => r.data),
  changePassword: (data) => api.put('/users/change-password', data).then((r) => r.data),
  getDownloadHistory: (params) => api.get('/users/download-history', { params }).then((r) => r.data),
};
