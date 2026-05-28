/**
 * Auth State Management
 * Manages authentication state for the application
 * Location: client/features/auth/state/
 */

class AuthState {
  constructor() {
    this.user = null;
    this.token = null;
    this.isAuthenticated = false;
    this.isLoading = false;
    this.error = null;
    this.listeners = [];
  }

  /**
   * Set authenticated user
   * @param {Object} user - User object
   */
  setUser(user) {
    this.user = user;
    this.isAuthenticated = !!user;
    this._notifyListeners('userChanged');
  }

  /**
   * Set authentication token
   * @param {string} token - JWT token
   */
  setToken(token) {
    this.token = token;
    this.isAuthenticated = !!token;
    this._notifyListeners('tokenChanged');
  }

  /**
   *   Clear authentication
   */
  logout() {
    this.user = null;
    this.token = null;
    this.isAuthenticated = false;
    this.error = null;
    this._notifyListeners('loggedOut');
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
   * Get current user
   * @returns {Object|null} Current user
   */
  getUser() {
    return this.user;
  }

  /**
   * Get authentication token
   * @returns {string|null} JWT token
   */
  getToken() {
    return this.token;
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
   * Notify all listeners of state change
   * @private
   */
  _notifyListeners(eventType) {
    this.listeners.forEach(listener => listener(eventType, this));
  }
}

module.exports = new AuthState();
