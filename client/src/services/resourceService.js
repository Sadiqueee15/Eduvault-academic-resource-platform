import api, { API_BASE_URL } from '../api/axios';

export const resourceService = {
  getAll: (params) => api.get('/resources', { params }).then((r) => r.data),
  getTrending: (limit = 6) => api.get('/resources/trending', { params: { limit } }).then((r) => r.data),
  getRecent: (limit = 6) => api.get('/resources/recent', { params: { limit } }).then((r) => r.data),
  getPublicStats: () => api.get('/resources/stats').then((r) => r.data),
  getById: (id) => api.get(`/resources/${id}`).then((r) => r.data),
  getMyUploads: (params) => api.get('/resources/my-uploads', { params }).then((r) => r.data),
  getTaxonomies: () => api.get('/taxonomies').then((r) => r.data),

  create: (formData, onUploadProgress) =>
    api
      .post('/resources', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      })
      .then((r) => r.data),

  update: (id, formData, onUploadProgress) =>
    api
      .put(`/resources/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      })
      .then((r) => r.data),

  remove: (id) => api.delete(`/resources/${id}`).then((r) => r.data),

  download: async (id, fallbackFilename = 'resource') => {
    const response = await api.post(`/resources/${id}/download`, null, {
      responseType: 'blob',
    });

    const disposition = response.headers['content-disposition'] || '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match?.[1] || fallbackFilename;

    const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  },

  getPreviewUrl: (id) => `${API_BASE_URL}/resources/${id}/preview`,
};
