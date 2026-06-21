/* ─────────────────────────────────────────────────────
   QuizVerse — API Client & Shared Utilities
   ───────────────────────────────────────────────────── */

const API_BASE_URL = 'http://localhost:5000/api';

// Toast Notification Helper
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  // Icon based on type
  let icon = 'ℹ️';
  if (type === 'success') icon = '✅';
  if (type === 'error') icon = '❌';
  if (type === 'warning') icon = '⚠️';

  toast.innerHTML = `<span>${icon}</span> <div>${message}</div>`;
  container.appendChild(toast);

  // Automatically fade and remove
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 4000);
}

// Global API Object
const API = {
  // Fetch JWT token
  getToken() {
    return localStorage.getItem('quizverse_token');
  },

  // Save JWT token
  setToken(token) {
    if (token) {
      localStorage.setItem('quizverse_token', token);
    } else {
      localStorage.removeItem('quizverse_token');
    }
  },

  // Get current user details
  getUser() {
    const userStr = localStorage.getItem('quizverse_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Save user details
  setUser(user) {
    if (user) {
      localStorage.setItem('quizverse_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('quizverse_user');
    }
  },

  // Clear authentication state
  clearAuth() {
    localStorage.removeItem('quizverse_token');
    localStorage.removeItem('quizverse_user');
  },

  // Core Request Wrapper
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    // Set headers
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);
      
      // Attempt to parse JSON response
      let data = {};
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      }

      if (!response.ok) {
        // If unauthorized or token expired
        if (response.status === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/register') {
          this.clearAuth();
          showToast('Session expired. Please log in again.', 'warning');
          // Dispatch global logout event to let app router redirect
          window.dispatchEvent(new Event('auth_expired'));
        }
        
        throw new Error(data.message || `API error: ${response.status}`);
      }

      return data;
    } catch (err) {
      console.error(`API Request failed for ${endpoint}:`, err);
      throw err;
    }
  },

  // GET
  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },

  // POST
  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined
    });
  },

  // PUT
  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined
    });
  },

  // DELETE
  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  },

  // Custom multi-part file upload
  async uploadFile(endpoint, file) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getToken();
    
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData
      });

      let data = {};
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      }

      if (!response.ok) {
        throw new Error(data.message || `Upload failed: ${response.status}`);
      }

      return data;
    } catch (err) {
      console.error(`Upload request failed for ${endpoint}:`, err);
      throw err;
    }
  },

  // Parse date strings safely as UTC if timezone suffix is missing
  parseDate(dateStr) {
    if (!dateStr) return new Date();
    if (typeof dateStr === 'string' && !dateStr.includes('T') && !dateStr.endsWith('Z')) {
      return new Date(dateStr.replace(' ', 'T') + 'Z');
    }
    return new Date(dateStr);
  }
};

// Expose globally
window.API = API;
window.showToast = showToast;
