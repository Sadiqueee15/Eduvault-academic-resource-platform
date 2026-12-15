import api from '../api/axios';

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getAnalytics: (days = 30) => api.get('/admin/analytics', { params: { days } }).then((r) => r.data),

  getResources: (params) => api.get('/admin/resources', { params }).then((r) => r.data),
  approveResource: (id) => api.patch(`/admin/resources/${id}/approve`).then((r) => r.data),
  rejectResource: (id, reason) =>
    api.patch(`/admin/resources/${id}/reject`, { reason }).then((r) => r.data),
  deleteResource: (id) => api.delete(`/admin/resources/${id}`).then((r) => r.data),

  getUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data),
  updateUserStatus: (id, isActive) =>
    api.patch(`/admin/users/${id}/status`, { isActive }).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),

  getReports: (params) => api.get('/admin/reports', { params }).then((r) => r.data),
  updateReport: (id, data) => api.patch(`/admin/reports/${id}`, data).then((r) => r.data),

  createTaxonomy: (data) => api.post('/admin/taxonomies', data).then((r) => r.data),
  deleteTaxonomy: (id) => api.delete(`/admin/taxonomies/${id}`).then((r) => r.data),
};
