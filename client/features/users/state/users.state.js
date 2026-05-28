/**
 * Users State Management
 * Manages user-related state
 * Location: client/features/users/state/
 */

class UsersState {
  constructor() {
    this.currentProfile = null;
    this.topContributors = [];
    this.isLoading = false;
    this.error = null;
    this.listeners = [];
  }

  /**
   * Set current user profile
   * @param {Object} profile - User profile object
   */
  setCurrentProfile(profile) {
    this.currentProfile = profile;
    this._notifyListeners('profileChanged');
  }

  /**
   * Set top contributors list
   * @param {Array} contributors - Contributors array
   */
  setTopContributors(contributors) {
    this.topContributors = contributors;
    this._notifyListeners('contributorsChanged');
  }

  /**
   * Update current profile
   * @param {Object} updates - Updates object
   */
  updateCurrentProfile(updates) {
    if (this.currentProfile) {
      this.currentProfile = { ...this.currentProfile, ...updates };
      this._notifyListeners('profileUpdated');
    }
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

module.exports = new UsersState();
