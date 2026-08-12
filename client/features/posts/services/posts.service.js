/**
 * Posts Service
 * Handles all post-related API calls
 * Location: client/features/posts/services/
 */

const API_CONFIG = require('../../shared/config/api.config');

class PostsService {
  constructor(authService) {
    this.baseURL = API_CONFIG.baseURL;
    this.authService = authService;
  }

  /**
   * Get posts with filters
   * @param {Object} filters - Filter object {category, sortBy, page, limit, search}
   * @returns {Promise<Object>} Posts and pagination data
   */
  async getPosts(filters = {}) {
    const queryParams = new URLSearchParams();
    
    if (filters.category) queryParams.append('category', filters.category);
    if (filters.sortBy) queryParams.append('sortBy', filters.sortBy);
    if (filters.page) queryParams.append('page', filters.page);
    if (filters.limit) queryParams.append('limit', filters.limit);
    if (filters.search) queryParams.append('search', filters.search);

    const endpoint = `${API_CONFIG.endpoints.posts.list}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    return this._request('GET', endpoint);
  }

  /**
   * Get trending posts
   * @returns {Promise<Object>} Trending posts
   */
  async getTrendingPosts() {
    return this._request('GET', API_CONFIG.endpoints.posts.trending);
  }

  /**
   * Get single post by ID
   * @param {string} postId - Post ID
   * @returns {Promise<Object>} Post details
   */
  async getPost(postId) {
    return this._request('GET', API_CONFIG.endpoints.posts.detail(postId));
  }

  /**
   * Create new post
   * @param {Object} postData - Post data {title, content, category, tags, sourceUrl}
   * @returns {Promise<Object>} Created post
   */
  async createPost(postData) {
    return this._request('POST', API_CONFIG.endpoints.posts.create, postData);
  }

  /**
   * Update post
   * @param {string} postId - Post ID
   * @param {Object} updates - Updates object
   * @returns {Promise<Object>} Updated post
   */
  async updatePost(postId, updates) {
    return this._request('PUT', API_CONFIG.endpoints.posts.update(postId), updates);
  }

  /**
   * Delete post
   * @param {string} postId - Post ID
   * @returns {Promise<Object>} Response
   */
  async deletePost(postId) {
    return this._request('DELETE', API_CONFIG.endpoints.posts.delete(postId));
  }

  /**
   * Like/Unlike post
   * @param {string} postId - Post ID
   * @returns {Promise<Object>} Updated like count
   */
  async likePost(postId) {
    return this._request('POST', API_CONFIG.endpoints.posts.like(postId));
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

module.exports = PostsService;

