/**
 * API Service Module
 * Centralized API calls for all frontend requests
 */
class ApiService {
  constructor(baseURL = window.TechHQConfig?.API_BASE || window.API_BASE || 'http://localhost:5000/api') {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('techHQ_token') || localStorage.getItem('techHQ_admin_token');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('techHQ_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('techHQ_token');
    localStorage.removeItem('techHQ_admin_token');
  }

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers
      });

      const text = await response.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch (parseError) {
        data = { message: text };
      }

      if (!response.ok) {
        const detail = data.message || data.error || response.statusText || 'Request failed';
        const err = new Error(`${detail}${response.status ? ` (${response.status})` : ''}`);
        err.status = response.status;
        // attach validation errors (if any) for callers to inspect
        err.details = data.errors || data;
        throw err;
      }

      return data;
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  // ===== AUTH ENDPOINTS =====
  async register(name, email, password) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
  }

  async login(email, password,) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  async adminLogin(email, password, mfaCode) {
    return this.request('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, mfaCode })
    });
  }

  async verifyToken() {
    return this.request('/auth/verify', { method: 'GET' });
  }

  // ==================== IMAGE UPLOAD ====================
  async uploadImage(file) {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(`${this.baseURL}/upload`, {
      method: 'POST',
      body: formData,
      headers: this.token ? { 'Authorization': `Bearer ${this.token}` } : {}
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || data.error || 'Upload failed');
    this.lastUpload = data.file || data;
    // Prefer returning a usable URL when available; fall back to key if not
    return data.url || data.key || data;
  }

  async getSignedFileUrl(key) {
    if (!key || /^https?:\/\//i.test(key)) return key;
    const data = await this.request(`/files/signed-url?key=${encodeURIComponent(key)}`, { method: 'GET' });
    return data.url;
  }

  async getSignedFileUrls(keys = []) {
    const data = await this.request('/files/signed-urls', {
      method: 'POST',
      body: JSON.stringify({ keys })
    });
    return data.files || [];
  }

  // ==================== LEARNING ====================
  async getLearningContent() {
    const [resources, roadmaps, challenges] = await Promise.all([
      this.request('/learning'),
      this.request('/learning/roadmaps'),
      this.request('/learning/challenges')
    ]);
    return {
      data: {
        resources: resources.data?.resources || resources.data || [],
        roadmaps: roadmaps.data?.roadmaps || [],
        challenges: challenges.data?.challenges || []
      }
    };
  }

  async updateLearningProgress(roadmapId, progress) {
    return this.request('/learning/progress', {
      method: 'POST',
      body: JSON.stringify({ roadmapId, progress })
    });
  }
  // ===== POSTS ENDPOINTS =====
  async getPosts(category = null, sortBy = 'latest', page = 1, limit = 10) {
    const params = new URLSearchParams({
      sortBy,
      page,
      limit,
      ...(category && { category })
    });
    return this.request(`/posts?${params}`, { method: 'GET' });
  }

  async getPost(id) {
    return this.request(`/posts/${id}`, { method: 'GET' });
  }

  async createPost(postData) {
    return this.request('/posts', {
      method: 'POST',
      body: JSON.stringify(postData)
    });
  }

  async updatePost(id, postData) {
    return this.request(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(postData)
    });
  }

  async deletePost(id) {
    return this.request(`/posts/${id}`, { method: 'DELETE' });
  }

  async likePost(id) {
    return this.request(`/posts/${id}/like`, { method: 'POST' });
  }

  async searchPosts(query) {
    return this.request(`/posts?search=${encodeURIComponent(query)}`, { method: 'GET' });
  }

  async getTrendingPosts() {
    return this.request('/posts/trending/all', { method: 'GET' });
  }

// ==================== SCHOLARSHIPS ====================
  async getScholarships(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/scholarships?${query}`);
  }

  async createScholarship(data) {
    return this.request('/scholarships', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateScholarship(id, data) {
    return this.request(`/scholarships/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async deleteScholarship(id) {
    return this.request(`/scholarships/${id}`, { method: 'DELETE' });
  }

  async trackScholarshipClick(id) {
    return this.request(`/scholarships/${id}/click`, { method: 'POST' });
  }
 // ==================== HACKATHONS ====================
  async getHackathons(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/hackathons?${query}`);
  }

 async createHackathon(data) {
  return this.request('/hackathons', {
    method: 'POST',
    body: JSON.stringify(data)
  });
 }

  async updateHackathon(id, data) {
    return this.request(`/hackathons/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async deleteHackathon(id) {
    return this.request(`/hackathons/${id}`, { method: 'DELETE' });
  }

  async trackHackathonClick(id) {
    return this.request(`/hackathons/${id}/click`, { method: 'POST' });
  }
  // ===== REPORTS ENDPOINTS =====
  async getReports() {
    return this.request('/reports', { method: 'GET' });
  }

  async createReport(data) {
    return this.request('/reports', { method: 'POST', body: JSON.stringify(data) });
  }

  async updateReport(id, data) {
    return this.request(`/reports/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  async deleteReport(id) {
    return this.request(`/reports/${id}`, { method: 'DELETE' });
  }

  // ===== ANNOUNCEMENTS ENDPOINTS =====
  async getAnnouncements(admin = false) {
    const endpoint = admin ? '/announcements' : '/announcements/active';
    return this.request(endpoint, { method: 'GET' });
  }

  async createAnnouncement(data) {
    return this.request('/announcements', { method: 'POST', body: JSON.stringify(data) });
  }

  async updateAnnouncement(id, data) {
    return this.request(`/announcements/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  async deleteAnnouncement(id) {
    return this.request(`/announcements/${id}`, { method: 'DELETE' });
  }

  // ===== SETTINGS ENDPOINTS =====
  async getSettings() {
    return this.request('/settings', { method: 'GET' });
  }

  async getPublicSettings() {
    return this.request('/settings/public', { method: 'GET' });
  }

  async updateSettings(data) {
    return this.request('/settings', { method: 'POST', body: JSON.stringify(data) });
  }

  async getSetting(key) {
    return this.request(`/settings/${key}`, { method: 'GET' });
  }

  // ===== HEALTH CHECK =====
  async getUserProfile(id) {
    return this.request(`/users/${id}`, { method: 'GET' });
  }

  async getUsers(page = 1, limit = 20, search = '') {
    const params = new URLSearchParams({ page, limit });
    if (search) params.set('search', search);
    return this.request(`/users?${params}`, { method: 'GET' });
  }

  async updateUserProfile(id, userData) {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData)
    });
  }

  async getTopContributors() {
    return this.request('/users/top/contributors', { method: 'GET' });
  }

  async followUser(id) {
    return this.request(`/users/${id}/follow`, { method: 'POST' });
  }

  // ===== COMMENTS ENDPOINTS =====
  async getPostComments(postId, page = 1, limit = 20) {
    const params = new URLSearchParams({ page, limit });
    return this.request(`/comments/post/${postId}?${params}`, { method: 'GET' });
  }

  async createComment(commentData) {
    return this.request('/comments', {
      method: 'POST',
      body: JSON.stringify(commentData)
    });
  }

  async updateComment(id, content) {
    return this.request(`/comments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ content })
    });
  }

  async deleteComment(id) {
    return this.request(`/comments/${id}`, { method: 'DELETE' });
  }

  async likeComment(id) {
    return this.request(`/comments/${id}/like`, { method: 'POST' });
  }

  // ===== HEALTH CHECK =====
  async healthCheck() {
    return this.request('/health', { method: 'GET' });
  }

  async getLearning(params = {}) {
    const query = new URLSearchParams({
      page: params.page || 1,
      limit: params.limit || 20,
      ...params
    });
    return this.request(`/learning?${query}`);
  }

  async createLearning(data) {
    return this.request('/learning', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateLearning(id, data) {
    return this.request(`/learning/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async deleteLearning(id) {
    return this.request(`/learning/${id}`, {
      method: 'DELETE'
    });
  }
}

// Create global instance
const api = new ApiService();
window.api = api;



