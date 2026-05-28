/**
 * App State Management
 * Manages global application state
 */

class AppState {
  constructor() {
    this.user = null;
    this.posts = [];
    this.activeFilter = 'all';
    this.activeSearch = '';
    this.sortMode = 'latest';
    this.liked = new Set();
    this.isAuthenticated = false;
    this.isLoading = false;
    this.error = null;
    this.theme = localStorage.getItem('techHQ-theme') || 'dark';
    this.currentPage = 1;
    this.totalPages = 1;

    this.restoreTheme();
  }

  // ===== USER MANAGEMENT =====
  setUser(user) {
    this.user = user;
    this.isAuthenticated = !!user;
    this.notifyObservers('userChanged');
  }

  clearUser() {
    this.user = null;
    this.isAuthenticated = false;
    api.clearToken();
    this.notifyObservers('userChanged');
  }

  // ===== POST MANAGEMENT =====
  setPosts(posts) {
    this.posts = posts;
    this.notifyObservers('postsChanged');
  }

  addPost(post) {
    this.posts.unshift(post);
    this.notifyObservers('postsChanged');
  }

  updatePost(id, updatedPost) {
    const index = this.posts.findIndex(p => p._id === id);
    if (index !== -1) {
      this.posts[index] = updatedPost;
      this.notifyObservers('postsChanged');
    }
  }

  removePost(id) {
    this.posts = this.posts.filter(p => p._id !== id);
    this.notifyObservers('postsChanged');
  }

  // ===== FILTER & SEARCH =====
  setActiveFilter(category) {
    this.activeFilter = category;
    this.currentPage = 1;
    this.notifyObservers('filterChanged');
  }

  setActiveSearch(query) {
    this.activeSearch = query;
    this.currentPage = 1;
    this.notifyObservers('searchChanged');
  }

  setSortMode(mode) {
    this.sortMode = mode;
    this.notifyObservers('sortChanged');
  }

  // ===== LIKES =====
  toggleLike(postId) {
    if (this.liked.has(postId)) {
      this.liked.delete(postId);
    } else {
      this.liked.add(postId);
    }
    this.notifyObservers('likeChanged');
  }

  isLiked(postId) {
    return this.liked.has(postId);
  }

  // ===== THEME =====
  setTheme(mode) {
    this.theme = mode;
    localStorage.setItem('techHQ-theme', mode);
    this.applyTheme();
    this.notifyObservers('themeChanged');
  }

  toggleTheme() {
    const newTheme = this.theme === 'dark' ? 'light' : 'dark';
    this.setTheme(newTheme);
  }

  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
    const btn = document.getElementById('theme-btn');
    if (btn) btn.textContent = this.theme === 'dark' ? '🌙' : '☀️';
  }

  restoreTheme() {
    this.applyTheme();
  }

  // ===== PAGINATION =====
  setPageInfo(page, totalPages) {
    this.currentPage = page;
    this.totalPages = totalPages;
    this.notifyObservers('pageChanged');
  }

  // ===== ERROR HANDLING =====
  setError(error) {
    this.error = error;
    this.notifyObservers('errorChanged');
  }

  clearError() {
    this.error = null;
    this.notifyObservers('errorChanged');
  }

  // ===== LOADING =====
  setLoading(isLoading) {
    this.isLoading = isLoading;
    this.notifyObservers('loadingChanged');
  }

  // ===== OBSERVER PATTERN =====
  observers = [];

  subscribe(callback) {
    this.observers.push(callback);
    return () => {
      this.observers = this.observers.filter(obs => obs !== callback);
    };
  }

  notifyObservers(eventType) {
    this.observers.forEach(callback => callback(eventType));
  }
}

// Create global state instance
const appState = new AppState();
