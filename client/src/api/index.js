import api from './client';

export const authApi = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  me: () => api.get('/auth/me'),
};

export const carsApi = {
  list: (params) => api.get('/cars', { params }),
  get: (id) => api.get(`/cars/${id}`),
  create: (data) => api.post('/cars', data),
  update: (id, data) => api.put(`/cars/${id}`, data),
  remove: (id) => api.delete(`/cars/${id}`),
  uploadPhotos: (id, files) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('photos', f));
    return api.post(`/cars/${id}/photos`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  setPrimaryPhoto: (id, photoId) => api.put(`/cars/${id}/photos/${photoId}/primary`),
  deletePhoto: (id, photoId) => api.delete(`/cars/${id}/photos/${photoId}`),
  uploadDocuments: (id, files, type) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('documents', f));
    if (type) fd.append('type', type);
    return api.post(`/cars/${id}/documents`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  deleteDocument: (id, docId) => api.delete(`/cars/${id}/documents/${docId}`),
};

export const maintenanceApi = {
  listByCar: (carId, params) => api.get(`/maintenance/car/${carId}`, { params }),
  create: (carId, data, files = []) => {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => v !== undefined && v !== null && fd.append(k, v));
    files.forEach((f) => fd.append('files', f));
    return api.post(`/maintenance/car/${carId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  update: (id, data) => api.put(`/maintenance/${id}`, data),
  remove: (id) => api.delete(`/maintenance/${id}`),
};

export const eventsApi = {
  list: (params) => api.get('/events', { params }),
  get: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  remove: (id) => api.delete(`/events/${id}`),
  updateEventCar: (id, carId, data) => api.put(`/events/${id}/cars/${carId}`, data),
};

export const alertsApi = {
  list: () => api.get('/alerts'),
  createCustom: (data) => api.post('/alerts', data),
  resolve: (id) => api.put(`/alerts/${id}/resolve`),
};

export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

export const usersApi = {
  list: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  remove: (id) => api.delete(`/users/${id}`),
};

export const carStatusesApi = {
  list: () => api.get('/car-statuses'),
  create: (data) => api.post('/car-statuses', data),
  update: (id, data) => api.put(`/car-statuses/${id}`, data),
  remove: (id) => api.delete(`/car-statuses/${id}`),
};

export const settingsApi = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
};
