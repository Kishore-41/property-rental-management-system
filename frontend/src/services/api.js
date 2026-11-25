import axios from 'axios';

// Support production Vercel deployment with dynamic backend API URL
const rawBaseUrl = import.meta.env.VITE_API_URL || '';
const cleanBaseUrl = rawBaseUrl.endsWith('/') ? rawBaseUrl.slice(0, -1) : rawBaseUrl;

const api = axios.create({
  baseURL: `${cleanBaseUrl}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Bearer token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle RFC 7807 ProblemDetail and 401 Session Expiry
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;

      if (status === 401) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_info');
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login?sessionExpired=true';
        }
      }

      // Format RFC 7807 ProblemDetail error object
      const errorMessage =
        data?.detail ||
        data?.title ||
        (data?.errors ? Object.values(data.errors).join(', ') : 'An unexpected error occurred');

      const customError = new Error(errorMessage);
      customError.status = status;
      customError.problemDetail = data;
      return Promise.reject(customError);
    }

    return Promise.reject(new Error(error.message || 'Network error, please check connection.'));
  }
);

export default api;
