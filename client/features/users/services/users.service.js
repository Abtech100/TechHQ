/**
 * Users Service
 * Handles all user-related API calls
 * Location: client/features/users/services/
 */

const API_CONFIG = require('../../shared/config/api.config');

class UsersService {
  constructor(authService) {
    this.baseURL = API_CONFIG.baseURL;
    this.authService = authService;
  }

  /**
   * Get user profile
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User profile with recent posts
   */
  async getUserProfile(userId) {
    return this._request('GET', API_CONFIG.endpoints.users.profile(userId));
  }

  /**
   * Get top contributors
   * @returns {Promise<Object>} Top contributors list
   */
  async getTopContributors() {
    return this._request('GET', API_CONFIG.endpoints.users.topContributors);
  }

  /**
   * Update user profile
   * @param {string} userId - User ID
   * @param {Object} updates - Updates {name, bio, avatar}
   * @returns {Promise<Object>} Updated user
   */
  async updateProfile(userId, updates) {
    return this._request('PUT', API_CONFIG.endpoints.users.update(userId), updates);
  }

  /**
   * Follow/Unfollow user
   * @param {string} userId - User ID to follow/unfollow
   * @returns {Promise<Object>} Response with following status
   */
  async followUser(userId) {
    return this._request('POST', API_CONFIG.endpoints.users.follow(userId));
  }

  /**
   * Get all users (admin)
   * @param {Object} options - Options {page, limit, search}
   * @returns {Promise<Object>} Users list with pagination
   */
  async getAllUsers(options = {}) {
    const queryParams = new URLSearchParams();
    
    if (options.page) queryParams.append('page', options.page);
    if (options.limit) queryParams.append('limit', options.limit);
    if (options.search) queryParams.append('search', options.search);

    const queryString = queryParams.toString();
    const endpoint = queryString ? `${API_CONFIG.endpoints.users.list}?${queryString}` : API_CONFIG.endpoints.users.list;
    return this._request('GET', endpoint);
  }

  /**
   * Generic request method with timeout support
   * @private
   */
  async _request(method, endpoint, data = null) {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (this.authService && this.authService.token) {
      headers['Authorization'] = `Bearer ${this.authService.token}`;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    const options = {
      method,
      headers,
      signal: controller.signal
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, options);
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message || 'Request failed');
      }

      return body;
    } catch (error) {
      if (error.name === 'AbortError') {
        console.error(`API Timeout [${method} ${endpoint}]: Request took too long`);
        throw new Error('Request timeout - please try again');
      }
      console.error(`API Error [${method} ${endpoint}]:`, error);
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
}

module.exports = UsersService;

