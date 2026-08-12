/**
 * Comments Service
 * Handles all comment-related API calls
 * Location: client/features/comments/services/
 */

const API_CONFIG = require('../../shared/config/api.config');

class CommentsService {
  constructor(authService) {
    this.baseURL = API_CONFIG.baseURL;
    this.authService = authService;
  }

  /**
   * Get comments for a post
   * @param {string} postId - Post ID
   * @param {Object} options - Options {page, limit}
   * @returns {Promise<Object>} Comments and pagination
   */
  async getPostComments(postId, options = {}) {
    const queryParams = new URLSearchParams();
    
    if (options.page) queryParams.append('page', options.page);
    if (options.limit) queryParams.append('limit', options.limit);

    const endpoint = `${API_CONFIG.endpoints.comments.byPost(postId)}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    return this._request('GET', endpoint);
  }

  /**
   * Create new comment
   * @param {Object} commentData - {content, post, parentComment}
   * @returns {Promise<Object>} Created comment
   */
  async createComment(commentData) {
    return this._request('POST', API_CONFIG.endpoints.comments.create, commentData);
  }

  /**
   * Update comment
   * @param {string} commentId - Comment ID
   * @param {Object} updates - Updates object
   * @returns {Promise<Object>} Updated comment
   */
  async updateComment(commentId, updates) {
    return this._request('PUT', API_CONFIG.endpoints.comments.update(commentId), updates);
  }

  /**
   * Delete comment
   * @param {string} commentId - Comment ID
   * @returns {Promise<Object>} Response
   */
  async deleteComment(commentId) {
    return this._request('DELETE', API_CONFIG.endpoints.comments.delete(commentId));
  }

  /**
   * Like/Unlike comment
   * @param {string} commentId - Comment ID
   * @returns {Promise<Object>} Updated like count
   */
  async likeComment(commentId) {
    return this._request('POST', API_CONFIG.endpoints.comments.like(commentId));
  }

  /**
   * Generic request method
   * @private
   */
  async _request(method, endpoint, data = null) {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (this.authService.token) {
      headers['Authorization'] = `Bearer ${this.authService.token}`;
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

module.exports = CommentsService;

