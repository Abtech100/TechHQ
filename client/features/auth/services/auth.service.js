/**
 * Authentication Service
 * Handles all authentication-related API calls
 * Location: client/features/auth/services/
 */

const API_CONFIG = require('../../shared/config/api.config');
const { STORAGE_KEYS } = require('../../shared/constants/constants');

class AuthService {
  constructor() {
    this.baseURL = API_CONFIG.baseURL;
    this.token = sessionStorage.getItem(STORAGE_KEYS.TOKEN);
  }

  /**
   * Register a new user
   * @param {string} name - User's full name
   * @param {string} email - User's email
   * @param {string} password - User's password
   * @returns {Promise<Object>} User and token data
   */
  async register(name, email, password) {
    return this._request('POST', API_CONFIG.endpoints.auth.register, {
      name,
      email,
      password
    });
  }

  /**
   * Login user
   * @param {string} email - User's email
   * @param {string} password - User's password
   * @returns {Promise<Object>} User and token data
   */
  async login(email, password) {
    const response = await this._request('POST', API_CONFIG.endpoints.auth.login, {
      email,
      password
    });
    if (response.data?.token) {
      this.setToken(response.data.token);
    }
    return response;
  }

  /**
   * Verify current session
   * @returns {Promise<Object>} Current user data
   */
  async verify() {
    return this._request('GET', API_CONFIG.endpoints.auth.verify);
  }

  /**
   * Request password reset
   * @param {string} email - User's email
   * @returns {Promise<Object>} Response
   */
  async forgotPassword(email) {
    return this._request('POST', API_CONFIG.endpoints.auth.forgotPassword, {
      email
    });
  }

  async resetPassword(token, password) {
    return this._request('POST', API_CONFIG.endpoints.auth.resetPassword, { token, password });
  }

  async changePassword(currentPassword, password) {
    return this._request('POST', API_CONFIG.endpoints.auth.changePassword, { currentPassword, password });
  }

  /**
   * Set authentication token
   * @param {string} token - JWT token
   */
  setToken(token) {
    this.token = token;
    sessionStorage.setItem(STORAGE_KEYS.TOKEN, token);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  }

  /**
   * Clear authentication token
   */
  clearToken() {
    this.token = null;
    sessionStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} True if token exists
   */
  isAuthenticated() {
    return !!this.token;
  }

  /**
   * Generic request method
   * @private
   */
  async _request(method, endpoint, data = null) {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const options = {
      method,
      headers,
      timeout: API_CONFIG.timeout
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
      console.error(`API Error [${method} ${endpoint}]:`, error);
      throw error;
    }
  }
}

// Export singleton instance
module.exports = new AuthService();

