/**
 * Comments State Management
 * Manages comments state
 * Location: client/features/comments/state/
 */

class CommentsState {
  constructor() {
    this.comments = [];
    this.isLoading = false;
    this.error = null;
    this.pagination = {
      total: 0,
      page: 1,
      limit: 20,
      pages: 0
    };
    this.listeners = [];
  }

  /**
   * Set comments list
   * @param {Array} comments - Comments array with nested replies
   */
  setComments(comments) {
    this.comments = comments;
    this._notifyListeners('commentsChanged');
  }

  /**
   * Add comment
   * @param {Object} comment - Comment object
   */
  addComment(comment) {
    this.comments.unshift(comment);
    this._notifyListeners('commentAdded');
  }

  /**
   * Update comment
   * @param {string} commentId - Comment ID
   * @param {Object} updates - Updates object
   */
  updateComment(commentId, updates) {
    this.comments = this.comments.map(c =>
      c._id === commentId ? { ...c, ...updates } : c
    );
    this._notifyListeners('commentUpdated');
  }

  /**
   * Remove comment
   * @param {string} commentId - Comment ID
   */
  removeComment(commentId) {
    this.comments = this.comments.filter(c => c._id !== commentId);
    this._notifyListeners('commentRemoved');
  }

  /**
   * Set pagination
   * @param {Object} pagination - Pagination data
   */
  setPagination(pagination) {
    this.pagination = pagination;
    this._notifyListeners('paginationChanged');
  }

  /**
   * Set loading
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

module.exports = new CommentsState();
