import api from './api';

export const reliefService = {
  // Public & Health
  getHealth: () => api.get('/health').then((r) => r.data.data),
  getPublicOverview: () => api.get('/public/overview').then((r) => r.data.data),

  // Admin Users
  getUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data.data),
  createUser: (payload) => api.post('/admin/users', payload).then((r) => r.data.data),
  updateUserStatus: (id, status) => api.patch(`/admin/users/${id}/status`, { status }).then((r) => r.data.data),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }).then((r) => r.data.data),

  // Volunteers
  getMyVolunteerProfile: () => api.get('/volunteers/me').then((r) => r.data.data),
  updateMyVolunteerProfile: (payload) => api.put('/volunteers/me', payload).then((r) => r.data.data),
  getVolunteers: (params) => api.get('/volunteers', { params }).then((r) => r.data.data),
  verifyVolunteer: (id, verificationStatus) =>
    api.patch(`/volunteers/${id}/verify`, { verificationStatus }).then((r) => r.data.data),
  matchVolunteers: (params) => api.get('/volunteers/match', { params }).then((r) => r.data.data),

  // Disasters
  getDisasters: (params) => api.get('/disasters', { params }).then((r) => r.data.data),
  createDisaster: (payload) => api.post('/disasters', payload).then((r) => r.data.data),
  updateDisaster: (id, payload) => api.put(`/disasters/${id}`, payload).then((r) => r.data.data),
  deleteDisaster: (id) => api.delete(`/disasters/${id}`).then((r) => r.data),

  // Affected Areas
  getAreas: (params) => api.get('/areas', { params }).then((r) => r.data.data),
  createArea: (payload) => api.post('/areas', payload).then((r) => r.data.data),
  updateArea: (id, payload) => api.put(`/areas/${id}`, payload).then((r) => r.data.data),
  deleteArea: (id) => api.delete(`/areas/${id}`).then((r) => r.data),

  // Relief Tasks & Assignments
  getTasks: (params) => api.get('/tasks', { params }).then((r) => r.data.data),
  getAvailableTasks: (params) => api.get('/tasks/available', { params }).then((r) => r.data.data),
  createTask: (payload) => api.post('/tasks', payload).then((r) => r.data.data),
  updateTask: (id, payload) => api.put(`/tasks/${id}`, payload).then((r) => r.data.data),
  verifyTask: (id) => api.patch(`/tasks/${id}/verify`).then((r) => r.data.data),
  deleteTask: (id) => api.delete(`/tasks/${id}`).then((r) => r.data),

  getAssignments: () => api.get('/assignments').then((r) => r.data.data),
  getMyAssignments: () => api.get('/assignments/my').then((r) => r.data.data),
  assignVolunteer: (taskId, volunteerUserId) =>
    api.post('/assignments/assign', { taskId, volunteerUserId }).then((r) => r.data.data),
  acceptTask: (taskId) => api.post(`/assignments/accept/${taskId}`).then((r) => r.data.data),
  updateAssignmentProgress: (id, payload) =>
    api.patch(`/assignments/${id}/progress`, payload).then((r) => r.data.data),

  // Resources & Allocations
  getResources: (params) => api.get('/resources', { params }).then((r) => r.data.data),
  createResource: (payload) => api.post('/resources', payload).then((r) => r.data.data),
  updateResource: (id, payload) => api.put(`/resources/${id}`, payload).then((r) => r.data.data),
  deleteResource: (id) => api.delete(`/resources/${id}`).then((r) => r.data),

  getAllocations: (params) => api.get('/allocations', { params }).then((r) => r.data.data),
  createAllocation: (payload) => api.post('/allocations', payload).then((r) => r.data.data),
  updateAllocationStatus: (id, status) =>
    api.patch(`/allocations/${id}/status`, { status }).then((r) => r.data.data),

  // SOS & Notifications
  getAllSos: () => api.get('/sos').then((r) => r.data.data),
  getMySos: () => api.get('/sos/my').then((r) => r.data.data),
  triggerSos: (payload) => api.post('/sos', payload).then((r) => r.data.data),
  updateSosStatus: (id, status) => api.patch(`/sos/${id}/status`, { status }).then((r) => r.data.data),

  getNotifications: () => api.get('/notifications').then((r) => r.data.data),
  markNotificationRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  markAllNotificationsRead: () => api.patch('/notifications/read-all').then((r) => r.data.data),

  // Reports
  getReportsSummary: () => api.get('/reports/summary').then((r) => r.data.data),
};
