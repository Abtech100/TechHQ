/**
 * Posts State Management
 * Manages posts and feed state
 * Location: client/features/posts/state/
 */

class PostsState {
  constructor() {
    this.posts = [];
    this.currentPost = null;
    this.trendingPosts = [];
    this.isLoading = false;
    this.error = null;
    this.pagination = {
      total: 0,
      page: 1,
      limit: 10,
      pages: 0
    };
    this.filters = {
      category: null,
      sortBy: 'latest',
      search: ''
    };
    this.listeners = [];
  }

  /**
   * Set posts list
   * @param {Array} posts - Posts array
   */
  setPosts(posts) {
    this.posts = posts;
    this._notifyListeners('postsChanged');
  }

  /**
   * Set current post (detail view)
   * @param {Object} post - Post object
   */
  setCurrentPost(post) {
    this.currentPost = post;
    this._notifyListeners('currentPostChanged');
  }

  /**
   * Set trending posts
   * @param {Array} posts - Trending posts
   */
  setTrendingPosts(posts) {
    this.trendingPosts = posts;
    this._notifyListeners('trendingChanged');
  }

  /**
   * Set pagination info
   * @param {Object} pagination - Pagination data
   */
  setPagination(pagination) {
    this.pagination = pagination;
    this._notifyListeners('paginationChanged');
  }

  /**
   * Set filters
   * @param {Object} filters - Filter object
   */
  setFilters(filters) {
    this.filters = { ...this.filters, ...filters };
    this._notifyListeners('filterChanged');
  }

  /**
   * Set loading state
   * @param {boolean} loading - Loading state
   */
  setLoading(loading) {
    this.isLoading = loading;
    this._notifyListeners('loadingChanged');
  }

  /**
   * Set error
   * @param {string|null} error - Error message
   */
  setError(error) {
    this.error = error;
    this._notifyListeners('errorChanged');
  }

  /**
   * Add a new post
   * @param {Object} post - Post object
   */
  addPost(post) {
    this.posts.unshift(post);
    this._notifyListeners('postAdded');
  }

  /**
   * Update a post
   * @param {string} postId - Post ID
   * @param {Object} updates - Updates object
   */
  updatePost(postId, updates) {
    this.posts = this.posts.map(p => 
      p._id === postId ? { ...p, ...updates } : p
    );
    if (this.currentPost?._id === postId) {
      this.currentPost = { ...this.currentPost, ...updates };
    }
    this._notifyListeners('postUpdated');
  }

  /**
   * Remove a post
   * @param {string} postId - Post ID
   */
  removePost(postId) {
    this.posts = this.posts.filter(p => p._id !== postId);
    if (this.currentPost?._id === postId) {
      this.currentPost = null;
    }
    this._notifyListeners('postRemoved');
  }

  /**
   * Subscribe to state changes
   * @param {Function} listener - Callback function
   */
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notify all listeners
   * @private
   */
  _notifyListeners(eventType) {
    this.listeners.forEach(listener => listener(eventType, this));
  }
}

module.exports = new PostsState();
