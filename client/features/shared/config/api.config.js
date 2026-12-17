/**
 * Shared API Configuration
 * Frontend API service layer
 * Location: client/features/shared/config/
 */

const API_CONFIG = {
  // Base URL for API calls
  baseURL: (typeof process !== 'undefined' && process.env && process.env.API_URL)
    ? process.env.API_URL
    : ((typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname))
      ? 'http://localhost:5000/api'
      : 'https://techhq.onrender.com/api'),
  
  // API Endpoints
  endpoints: {
    // Auth endpoints
    auth: {
      register: '/auth/register',
      login: '/auth/login',
      verify: '/auth/verify',
      forgotPassword: '/auth/forgot-password',
      resetPassword: '/auth/reset-password',
      changePassword: '/auth/change-password'
    },
    
    // Posts endpoints
    posts: {
      list: '/posts',
      trending: '/posts/trending/all',
      detail: (id) => `/posts/${id}`,
      create: '/posts',
      update: (id) => `/posts/${id}`,
      delete: (id) => `/posts/${id}`,
      like: (id) => `/posts/${id}/like`
    },
    
    // Comments endpoints
    comments: {
      byPost: (postId) => `/comments/post/${postId}`,
      create: '/comments',
      update: (id) => `/comments/${id}`,
      delete: (id) => `/comments/${id}`,
      like: (id) => `/comments/${id}/like`
    },
    
    // Users endpoints
    users: {
      profile: (id) => `/users/${id}`,
      topContributors: '/users/top/contributors',
      update: (id) => `/users/${id}`,
      follow: (id) => `/users/${id}/follow`,
      list: '/users'
    }
  },
  
  // Request timeout (ms)
  timeout: 30000,
  
  // Retry configuration
  retry: {
    attempts: 3,
    delay: 1000 // ms
  }
};

module.exports = API_CONFIG;
